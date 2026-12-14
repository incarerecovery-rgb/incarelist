import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendAdminNotification } from "@/lib/email";
import { daysForType, type ListingType } from "@/lib/listings";
import { slugify } from "@/lib/slugify";

export const dynamic = "force-dynamic";

const LINK_HOURS = 48;

// The link in the "Confirm your InCareList post" email lands here. It works
// in any browser (no sign-in cookie needed): we look up the waiting post by
// its secret token, find or create the account for that email, and publish
// the post under it. The person can later sign in with the same email to
// renew or take it down from My Listings.
async function userIdForEmail(admin: NonNullable<ReturnType<typeof createAdminClient>>, email: string) {
  // Creates the account if it doesn't exist yet (and confirms the email,
  // since they just proved they can read it).
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (created.data?.user) return created.data.user.id;

  // Already has an account: this returns it without sending anything.
  const link = await admin.auth.admin.generateLink({ type: "magiclink", email });
  return link.data?.user?.id ?? null;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const token = searchParams.get("token") ?? "";
  const fail = (reason: string) => NextResponse.redirect(`${origin}/post?confirm=${reason}`);

  if (!/^[a-f0-9]{64}$/.test(token)) return fail("invalid");

  const admin = createAdminClient();
  if (!admin) return fail("error");

  const { data: pending } = await admin
    .from("pending_posts")
    .select("id, email, payload, created_at")
    .eq("token", token)
    .maybeSingle();

  if (!pending) return fail("used");
  if (Date.now() - new Date(pending.created_at).getTime() > LINK_HOURS * 3_600_000) {
    await admin.from("pending_posts").delete().eq("id", pending.id);
    return fail("expired");
  }

  const userId = await userIdForEmail(admin, pending.email);
  if (!userId) return fail("error");

  const row = pending.payload as Record<string, unknown>;
  const type = String(row.type) as ListingType;
  const base = slugify(`${row.title} ${row.city ?? row.county}`).slice(0, 70) || "listing";
  const slug = `${base}-${crypto.randomUUID().slice(0, 6)}`;

  const { error } = await admin.from("listings").insert({
    ...row,
    user_id: userId,
    slug,
    status: "active",
    expires_at: new Date(Date.now() + daysForType(type) * 86_400_000).toISOString(),
  });
  if (error) return fail("error");

  // One use only.
  await admin.from("pending_posts").delete().eq("id", pending.id);

  // Tidy up confirmations nobody clicked.
  await admin
    .from("pending_posts")
    .delete()
    .lt("created_at", new Date(Date.now() - LINK_HOURS * 3_600_000).toISOString());

  await sendAdminNotification(
    `New ${type} post: ${row.title}`,
    `${pending.email} posted "${row.title}" (${type}, ${row.county} County).\n\nView it: https://incarelist.com/listings/${slug}\nBlock it if needed: https://incarelist.com/admin/listings`
  );

  for (const path of ["/", "/jobs", "/for-sale", "/services", "/admin/listings"]) revalidatePath(path);
  return NextResponse.redirect(`${origin}/listings/${slug}?posted=1`);
}
