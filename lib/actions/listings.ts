"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { sendAdminNotification, sendListingMessage, sendPlainEmail } from "@/lib/email";
import { normalizeUrl } from "@/lib/normalize-url";
import { slugify } from "@/lib/slugify";
import {
  CA_COUNTIES,
  EMPLOYMENT_TYPES,
  FACILITY_TYPES,
  JOB_ROLES,
  PAY_UNITS,
  SERVICE_CATEGORIES,
  daysForType,
  isListingType,
  type ListingType,
} from "@/lib/listings";

export interface ListingActionResult {
  ok: boolean;
  message: string;
  slug?: string;
  pending?: boolean;
}

function text(formData: FormData, key: string, max = 5000) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function money(formData: FormData, key: string): number | null | "bad" {
  const raw = text(formData, key, 40).replace(/[$,\s]/g, "");
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return "bad";
  return n;
}

function refreshListingPages(slug?: string) {
  revalidatePath("/jobs");
  revalidatePath("/for-sale");
  revalidatePath("/my-listings");
  revalidatePath("/admin/listings");
  revalidatePath("/");
  if (slug) revalidatePath(`/listings/${slug}`);
}

// Types people can post today. "event" exists in the database but is
// switched off until the site has more activity.
const POSTABLE_TYPES = ["job", "sale", "lease", "service"];

// Validates a submitted post and turns it into a database row (without an
// owner yet). Returns an error message instead when something is missing.
function buildListingRow(formData: FormData): { row: Record<string, unknown> } | { error: string } {
  const type = text(formData, "type", 10);
  if (!isListingType(type) || !POSTABLE_TYPES.includes(type)) return { error: "Please choose what you're posting." };

  const title = text(formData, "title", 120);
  const orgName = text(formData, "orgName", 120);
  const county = text(formData, "county", 40);
  const city = text(formData, "city", 80);
  const description = text(formData, "description", 5000);
  const contactName = text(formData, "contactName", 80);
  const contactPhone = text(formData, "contactPhone", 40);
  const applyUrl = normalizeUrl(text(formData, "applyUrl", 300));

  if (title.length < 5) return { error: "Please add a title of at least 5 characters." };
  if (!CA_COUNTIES.includes(county)) return { error: "Please choose a California county." };
  if (description.length < 20) return { error: "Please add a description of at least 20 characters." };

  const row: Record<string, unknown> = {
    type,
    title,
    org_name: orgName || null,
    county,
    city: city || null,
    description,
    contact_name: contactName || null,
    contact_phone: contactPhone || null,
    apply_url: applyUrl || null,
    status: "active",
  };

  if (type === "job") {
    const jobRole = text(formData, "jobRole", 80);
    const employmentType = text(formData, "employmentType", 20);
    const payUnit = text(formData, "payUnit", 10);
    const payMin = money(formData, "payMin");
    const payMax = money(formData, "payMax");
    const shift = text(formData, "shift", 120);

    if (!orgName) return { error: "Please add the facility or business name." };
    if (!JOB_ROLES.includes(jobRole)) return { error: "Please choose a role." };
    if (!EMPLOYMENT_TYPES.some((e) => e.value === employmentType)) {
      return { error: "Please choose full-time, part-time, or another schedule type." };
    }
    if (payMin === "bad" || payMax === "bad" || payMin === null) {
      return { error: "Please add the pay (a number, like 20 or 22.50). California requires pay in job posts." };
    }
    if (payMax !== null && payMax < payMin) return { error: "The top of the pay range can't be lower than the bottom." };
    if (!PAY_UNITS.some((u) => u.value === payUnit)) {
      return { error: "Please choose per hour, per day, per month, or per year." };
    }

    Object.assign(row, {
      job_role: jobRole,
      employment_type: employmentType,
      pay_min: payMin,
      pay_max: payMax,
      pay_unit: payUnit,
      shift: shift || null,
    });
  } else if (type === "service") {
    const serviceCategory = text(formData, "serviceCategory", 80);
    const serviceArea = text(formData, "serviceArea", 200);
    if (!orgName) return { error: "Please add your business name." };
    if (!SERVICE_CATEGORIES.includes(serviceCategory)) return { error: "Please choose the kind of service you offer." };
    Object.assign(row, { service_category: serviceCategory, service_area: serviceArea || null });
  } else {
    const facilityType = text(formData, "facilityType", 80);
    const capacityRaw = text(formData, "capacity", 10);
    const capacity = capacityRaw ? Number(capacityRaw) : null;
    const price = money(formData, type === "sale" ? "askingPrice" : "monthlyRent");
    const confidential = formData.get("confidential") === "on";
    const realEstate = text(formData, "realEstateIncluded", 10);

    if (!FACILITY_TYPES.includes(facilityType)) return { error: "Please choose the type of facility or space." };
    if (capacity !== null && (!Number.isInteger(capacity) || capacity < 0 || capacity > 1000)) {
      return { error: "Please enter licensed capacity as a whole number, like 6." };
    }
    if (price === "bad") return { error: "Please enter the price as a number, like 250000." };
    if (!confidential && !orgName && type === "sale") {
      return { error: "Please add the business name, or tick Keep this listing confidential." };
    }

    Object.assign(row, {
      facility_type: facilityType,
      capacity,
      asking_price: type === "sale" ? price : null,
      monthly_rent: type === "lease" ? price : null,
      real_estate_included: type === "sale" ? (realEstate === "yes" ? true : realEstate === "no" ? false : null) : null,
      confidential,
      org_name: confidential ? null : orgName || null,
      city: confidential ? null : city || null,
    });
  }

  return { row };
}

function newSlug(title: string, place: string) {
  const base = slugify(`${title} ${place}`).slice(0, 70) || "listing";
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

function expiryFor(type: string) {
  return new Date(Date.now() + daysForType(type as ListingType) * 86_400_000).toISOString();
}

export async function createListing(formData: FormData): Promise<ListingActionResult> {
  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, message: "Not connected to a database yet — add Supabase keys to enable posting." };
  }

  // Bots fill in this hidden field; people never see it.
  if (text(formData, "website", 200)) return { ok: true, message: "Check your email.", pending: true };

  const built = buildListingRow(formData);
  if ("error" in built) return { ok: false, message: built.error };
  const row = built.row;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Signed in: publish right away.
  if (user) {
    const slug = newSlug(String(row.title), String(row.city ?? row.county));
    const { error } = await supabase
      .from("listings")
      .insert({ ...row, user_id: user.id, slug, expires_at: expiryFor(String(row.type)) });
    if (error) return { ok: false, message: "Something went wrong saving your post. Please try again." };

    await sendAdminNotification(
      `New ${row.type} post: ${row.title}`,
      `${user.email} posted "${row.title}" (${row.type}, ${row.county} County).\n\nView it: https://incarelist.com/listings/${slug}\nBlock it if needed: https://incarelist.com/admin/listings`
    );
    refreshListingPages(slug);
    return { ok: true, message: "Your post is live.", slug };
  }

  // Not signed in: hold the post and email a confirmation link. The link
  // works in any browser or phone, and publishes the post under that email.
  const email = text(formData, "email", 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Please enter your email so we can confirm your post." };
  }

  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "Posting isn't fully connected yet. Please sign in to post." };

  // A little protection against someone flooding an inbox with confirmations.
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await admin
    .from("pending_posts")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gt("created_at", hourAgo);
  if ((count ?? 0) >= 5) {
    return { ok: false, message: "Too many posts waiting for confirmation from this email. Please check your inbox." };
  }

  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const { error } = await admin.from("pending_posts").insert({ token, email, payload: row });
  if (error) return { ok: false, message: "Something went wrong saving your post. Please try again." };

  const sent = await sendPlainEmail({
    to: email,
    subject: `Confirm your InCareList post: ${row.title}`,
    text: [
      `Thanks for posting on InCareList!`,
      "",
      `Click this link to publish "${row.title}":`,
      `https://incarelist.com/post/confirm?token=${token}`,
      "",
      "The link works for 48 hours. Replies to your post will come to this email address.",
      "Didn't post anything? Just ignore this email and nothing will be published.",
      "",
      "— InCareList",
    ].join("\n"),
  });
  if (!sent) {
    await admin.from("pending_posts").delete().eq("token", token);
    return { ok: false, message: "We couldn't send the confirmation email. Please sign in to post instead." };
  }

  return {
    ok: true,
    pending: true,
    message: `Almost done! We sent a link to ${email}. Click it to publish your post. Check your spam folder if you don't see it.`,
  };
}

async function ownerUpdate(id: string, changes: Record<string, unknown>) {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in.");

  const { data, error } = await supabase
    .from("listings")
    .update(changes)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("slug")
    .maybeSingle();
  if (error) throw new Error("Couldn't update this post.");
  refreshListingPages(data?.slug);
}

// Free renewal: another full term (30 days, or 90 for services) from today,
// or from the current end date if it hasn't passed yet, capped at 90 days
// ahead. Events can't be renewed: they end the day after they happen.
export async function renewListing(id: string, currentExpiresAt: string, type: string = "job") {
  if (type === "event") return;
  const days = daysForType(type as ListingType);
  const start = Math.max(Date.now(), new Date(currentExpiresAt).getTime());
  const cap = Date.now() + 90 * 86_400_000;
  const expires = Math.min(start + days * 86_400_000, cap);
  await ownerUpdate(id, { status: "active", expires_at: new Date(expires).toISOString(), reminder_sent_at: null });
}

export async function removeListing(id: string) {
  await ownerUpdate(id, { status: "removed" });
}

async function requireAdminClient() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!isAdminEmail(user?.email)) throw new Error("Not authorized.");
  const admin = createAdminClient();
  if (!admin) throw new Error("Admin client is not configured.");
  return admin;
}

export async function adminBlockListing(id: string) {
  const admin = await requireAdminClient();
  await admin.from("listings").update({ status: "blocked" }).eq("id", id);
  refreshListingPages();
}

export async function adminRestoreListing(id: string) {
  const admin = await requireAdminClient();
  await admin.from("listings").update({ status: "active" }).eq("id", id);
  refreshListingPages();
}

// "Contact this poster" form on a listing page. The message goes to the
// email on the poster's account (never shown on the site), with reply-to
// set to the sender so the poster can simply hit reply.
export async function contactListingPoster(formData: FormData): Promise<ListingActionResult> {
  // Hidden field real people never fill in; bots usually do.
  if (text(formData, "website", 200)) return { ok: true, message: "Message sent." };

  const slug = text(formData, "slug", 120);
  const senderName = text(formData, "senderName", 80);
  const senderEmail = text(formData, "senderEmail", 120);
  const senderPhone = text(formData, "senderPhone", 40);
  const message = text(formData, "message", 3000);

  if (!slug || !senderName || !senderEmail || message.length < 10) {
    return { ok: false, message: "Please add your name, email, and a short message." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    return { ok: false, message: "Please check your email address." };
  }

  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "Messaging isn't connected yet." };

  const { data: listing } = await admin
    .from("listings")
    .select("user_id, title, type, status, expires_at")
    .eq("slug", slug)
    .maybeSingle();

  if (!listing || listing.status !== "active" || new Date(listing.expires_at) <= new Date()) {
    return { ok: false, message: "This post is no longer active." };
  }

  const { data: owner } = await admin.auth.admin.getUserById(listing.user_id);
  const to = owner?.user?.email;
  if (!to) return { ok: false, message: "We couldn't reach this poster. Please try again later." };

  return sendListingMessage({
    to,
    listingTitle: listing.title,
    isJob: listing.type === "job",
    senderName,
    senderEmail,
    senderPhone: senderPhone || undefined,
    message,
  });
}
