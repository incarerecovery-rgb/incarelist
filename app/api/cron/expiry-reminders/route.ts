import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPlainEmail } from "@/lib/email";

// Sends one "your post expires soon" email per post or worker profile.
// Called once a day by the Netlify scheduled function in
// netlify/functions/expiry-reminders.mjs. Running it more often is
// harmless: each item is marked as reminded and never emailed twice
// (renewing clears the mark so the next expiry gets a reminder too).
// If CRON_SECRET is set in Netlify, callers must send it.

export const dynamic = "force-dynamic";

const SITE = "https://incarelist.com";
const DAY = 86_400_000;

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("x-cron-secret") !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "not configured" }, { status: 500 });

  const now = Date.now();
  const emailCache = new Map<string, string | null>();
  async function emailFor(userId: string) {
    if (!emailCache.has(userId)) {
      const { data } = await admin!.auth.admin.getUserById(userId);
      emailCache.set(userId, data?.user?.email ?? null);
    }
    return emailCache.get(userId) ?? null;
  }

  let sent = 0;
  let failed = 0;

  // Job, for-sale, and for-lease posts: 3 days before they expire.
  const { data: posts } = await admin
    .from("listings")
    .select("id, user_id, title, type, expires_at")
    .eq("status", "active")
    .neq("type", "event")
    .is("reminder_sent_at", null)
    .gt("expires_at", new Date(now).toISOString())
    .lte("expires_at", new Date(now + 3 * DAY).toISOString())
    .limit(200);

  for (const post of posts ?? []) {
    const to = await emailFor(post.user_id);
    if (!to) continue;
    const when = new Date(post.expires_at).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: "America/Los_Angeles",
    });
    const ok = await sendPlainEmail({
      to,
      subject: `Your InCareList post "${post.title}" expires ${when}`,
      text: [
        `Your ${post.type === "job" ? "job post" : "listing"} "${post.title}" comes off InCareList on ${when}.`,
        "",
        `Still need it? Renew it free for another ${post.type === "service" ? 90 : 30} days:`,
        `${SITE}/my-listings`,
        "",
        post.type === "job"
          ? "Already hired? You don't need to do anything. It will come down on its own."
          : post.type === "service"
            ? "No longer offering this? You don't need to do anything. It will come down on its own."
            : "Already sold or leased? You don't need to do anything. It will come down on its own.",
        "",
        "— InCareList",
      ].join("\n"),
    });
    if (ok) {
      sent++;
      await admin.from("listings").update({ reminder_sent_at: new Date().toISOString() }).eq("id", post.id);
    } else {
      failed++;
    }
  }

  // Ready to work profiles: 5 days before they expire.
  const { data: workers } = await admin
    .from("worker_profiles")
    .select("id, user_id, first_name, expires_at")
    .eq("status", "active")
    .is("reminder_sent_at", null)
    .gt("expires_at", new Date(now).toISOString())
    .lte("expires_at", new Date(now + 5 * DAY).toISOString())
    .limit(200);

  for (const w of workers ?? []) {
    const to = await emailFor(w.user_id);
    if (!to) continue;
    const ok = await sendPlainEmail({
      to,
      subject: "Your InCareList Ready to Work profile is about to expire",
      text: [
        `Hi ${w.first_name},`,
        "",
        "Your Ready to Work profile will be hidden from employers in a few days.",
        "Still looking for work? Keep it up for another 90 days, free:",
        `${SITE}/ready-to-work`,
        "",
        "Found a job? Congratulations! You don't need to do anything.",
        "",
        "— InCareList",
      ].join("\n"),
    });
    if (ok) {
      sent++;
      await admin.from("worker_profiles").update({ reminder_sent_at: new Date().toISOString() }).eq("id", w.id);
    } else {
      failed++;
    }
  }

  return NextResponse.json({ sent, failed });
}
