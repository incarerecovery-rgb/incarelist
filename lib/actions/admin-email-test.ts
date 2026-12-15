"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/supabase/admin";

// Sends one test email to the signed-in admin and reports exactly what
// Resend answered, so email problems can be diagnosed without guessing.
export async function sendTestEmail() {
  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user?.email || !isAdminEmail(user.email)) redirect("/admin/email-test?result=" + encodeURIComponent("Not authorized."));

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    redirect("/admin/email-test?result=" + encodeURIComponent("RESEND_API_KEY is not set in Netlify."));
  }

  const from = process.env.NOTIFICATIONS_FROM_EMAIL || "InCareList <onboarding@resend.dev>";
  let result: string;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [user.email],
        subject: "InCareList email test",
        text: "If you're reading this, InCareList can send email. Posting, applications, and reminders will work.",
      }),
    });
    const body = await res.text();
    result = res.ok
      ? `SUCCESS: Resend accepted the email to ${user.email}. Check your inbox (and spam).`
      : `FAILED (${res.status}) sending from "${from}": ${body.slice(0, 400)}`;
  } catch (e) {
    result = `FAILED: could not reach Resend (${e instanceof Error ? e.message : "unknown error"}).`;
  }
  redirect("/admin/email-test?result=" + encodeURIComponent(result));
}
