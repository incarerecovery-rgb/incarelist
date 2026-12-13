"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { sendPlainEmail } from "@/lib/email";
import { slugify } from "@/lib/slugify";
import { CA_COUNTIES, JOB_ROLES } from "@/lib/listings";
import { AVAILABILITY, WORKER_DAYS } from "@/lib/workers";

export interface WorkerActionResult {
  ok: boolean;
  message: string;
}

function text(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function refresh() {
  revalidatePath("/workers");
  revalidatePath("/ready-to-work");
  revalidatePath("/admin/workers");
}

async function signedIn() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, user: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function saveWorkerProfile(formData: FormData): Promise<WorkerActionResult> {
  const { supabase, user } = await signedIn();
  if (!supabase) return { ok: false, message: "Not connected to a database yet." };
  if (!user) return { ok: false, message: "Please sign in first." };

  const firstName = text(formData, "firstName", 40);
  const lastInitial = text(formData, "lastInitial", 1).toUpperCase();
  const role = text(formData, "role", 80);
  const county = text(formData, "county", 40);
  const yearsRaw = text(formData, "yearsExperience", 3);
  const years = yearsRaw === "" ? null : Number(yearsRaw);
  const certifications = text(formData, "certifications", 300);
  const languages = text(formData, "languages", 120);
  const about = text(formData, "about", 1500);
  const availability = formData.getAll("availability").map(String).filter((a) => AVAILABILITY.includes(a));

  if (!firstName) return { ok: false, message: "Please add your first name." };
  if (lastInitial && !/^[A-Z]$/.test(lastInitial)) {
    return { ok: false, message: "Last initial should be one letter." };
  }
  if (!JOB_ROLES.includes(role)) return { ok: false, message: "Please choose the kind of work you do." };
  if (!CA_COUNTIES.includes(county)) return { ok: false, message: "Please choose your county." };
  if (years !== null && (!Number.isInteger(years) || years < 0 || years > 60)) {
    return { ok: false, message: "Years of experience should be a whole number, like 3." };
  }
  // Keep contact details off the public profile: people reach you through the site.
  const contactPattern = /(\b\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}\b)|([^\s@]+@[^\s@]+\.[^\s@]+)/;
  if (contactPattern.test(about) || contactPattern.test(certifications)) {
    return {
      ok: false,
      message:
        "Please remove phone numbers and email addresses. Employers contact you through InCareList, and your reply goes from your own email.",
    };
  }

  const fields = {
    first_name: firstName,
    last_initial: lastInitial || null,
    role,
    county,
    years_experience: years,
    certifications: certifications || null,
    languages: languages || null,
    availability,
    about: about || null,
  };

  const { data: existing } = await supabase
    .from("worker_profiles")
    .select("id, status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing?.status === "blocked") {
    return { ok: false, message: "This profile was removed by InCareList. Contact us if you think that's a mistake." };
  }

  const { error } = existing
    ? await supabase.from("worker_profiles").update(fields).eq("id", existing.id)
    : await supabase.from("worker_profiles").insert({
        ...fields,
        user_id: user.id,
        status: "active",
        slug: `${slugify(`${firstName} ${role} ${county}`).slice(0, 60)}-${crypto.randomUUID().slice(0, 6)}`,
        expires_at: new Date(Date.now() + WORKER_DAYS * 86_400_000).toISOString(),
      });

  if (error) return { ok: false, message: "Something went wrong saving your profile. Please try again." };

  refresh();
  return {
    ok: true,
    message: existing ? "Profile updated." : "Your profile is live. Employers can now find you and send you messages.",
  };
}

async function ownerUpdate(changes: Record<string, unknown>) {
  const { supabase, user } = await signedIn();
  if (!supabase || !user) throw new Error("Please sign in.");
  const { error } = await supabase.from("worker_profiles").update(changes).eq("user_id", user.id);
  if (error) throw new Error("Couldn't update your profile.");
  refresh();
}

export async function setWorkerVisible(visible: boolean) {
  await ownerUpdate({ status: visible ? "active" : "hidden" });
}

export async function renewWorkerProfile() {
  await ownerUpdate({
    status: "active",
    expires_at: new Date(Date.now() + WORKER_DAYS * 86_400_000).toISOString(),
    reminder_sent_at: null,
  });
}

export async function deleteWorkerProfile() {
  const { supabase, user } = await signedIn();
  if (!supabase || !user) throw new Error("Please sign in.");
  await supabase.from("worker_profiles").delete().eq("user_id", user.id);
  refresh();
}

// An employer (who must be signed in, so we have a real email for them)
// messages a worker. The email goes to the worker's account address with
// reply-to set to the employer; neither address is shown on the site.
export async function contactWorker(formData: FormData): Promise<WorkerActionResult> {
  if (text(formData, "website", 200)) return { ok: true, message: "Message sent." };

  const { user } = await signedIn();
  if (!user?.email) return { ok: false, message: "Please sign in to contact workers." };

  const slug = text(formData, "slug", 120);
  const senderName = text(formData, "senderName", 80);
  const facility = text(formData, "facility", 120);
  const phone = text(formData, "senderPhone", 40);
  const message = text(formData, "message", 2000);

  if (!senderName || !facility || message.length < 10) {
    return { ok: false, message: "Please add your name, your facility or business, and a short message." };
  }

  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "Messaging isn't connected yet." };

  const { data: worker } = await admin
    .from("worker_profiles")
    .select("user_id, first_name, status, expires_at")
    .eq("slug", slug)
    .maybeSingle();
  if (!worker || worker.status !== "active" || new Date(worker.expires_at) <= new Date()) {
    return { ok: false, message: "This profile is no longer available." };
  }
  if (worker.user_id === user.id) return { ok: false, message: "That's your own profile." };

  const { data: owner } = await admin.auth.admin.getUserById(worker.user_id);
  const to = owner?.user?.email;
  if (!to) return { ok: false, message: "We couldn't reach this person. Please try again later." };

  const ok = await sendPlainEmail({
    to,
    replyTo: user.email,
    subject: `${facility} wants to talk to you about work (via InCareList)`,
    text: [
      `Hi ${worker.first_name},`,
      "",
      `An employer found your Ready to Work profile on InCareList:`,
      "",
      `From: ${senderName}, ${facility}`,
      `Email: ${user.email}`,
      phone ? `Phone: ${phone}` : null,
      "",
      message,
      "",
      "---",
      "To answer, just reply to this email. Your email address is only shared if you reply.",
      "Be careful with any offer that asks you to pay money, cash a check, or share bank details.",
      "Hide or update your profile anytime: https://incarelist.com/ready-to-work",
    ]
      .filter((l) => l !== null)
      .join("\n"),
  });

  return ok
    ? { ok: true, message: `Sent. ${worker.first_name} will reply to ${user.email} if interested.` }
    : { ok: false, message: "Something went wrong sending your message. Please try again." };
}

async function requireAdmin() {
  const { user } = await signedIn();
  if (!isAdminEmail(user?.email)) throw new Error("Not authorized.");
  const admin = createAdminClient();
  if (!admin) throw new Error("Admin client is not configured.");
  return admin;
}

export async function adminBlockWorker(id: string) {
  const admin = await requireAdmin();
  await admin.from("worker_profiles").update({ status: "blocked" }).eq("id", id);
  refresh();
}

export async function adminUnblockWorker(id: string) {
  const admin = await requireAdmin();
  await admin.from("worker_profiles").update({ status: "active" }).eq("id", id);
  refresh();
}
