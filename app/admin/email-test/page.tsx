import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/supabase/admin";
import { sendTestEmail } from "@/lib/actions/admin-email-test";

export const metadata = { title: "Admin — Email test", robots: { index: false } };
export const dynamic = "force-dynamic";

function Row({ label, ok, value }: { label: string; ok: boolean; value: string }) {
  return (
    <li className="flex items-start justify-between gap-4 rounded-xl border border-line bg-white px-4 py-3">
      <span className="font-mono text-sm text-ink">{label}</span>
      <span className={`text-right text-sm font-semibold ${ok ? "text-green-700" : "text-red-700"}`}>{value}</span>
    </li>
  );
}

export default async function EmailTestPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user) redirect("/sign-in?next=/admin/email-test");
  if (!isAdminEmail(user.email)) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">You don't have access to this page.</p>
      </div>
    );
  }

  const { result } = await searchParams;
  const from = process.env.NOTIFICATIONS_FROM_EMAIL;

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Admin</p>
        <h1 className="font-display text-3xl font-semibold text-ink mb-2">Email test</h1>
        <p className="text-ink/60 mb-6">
          Checks the settings InCareList uses to send confirmation links, applications, messages, and reminders.
        </p>

        <ul className="space-y-2 mb-6">
          <Row label="RESEND_API_KEY" ok={Boolean(process.env.RESEND_API_KEY)} value={process.env.RESEND_API_KEY ? "Set" : "Missing"} />
          <Row
            label="NOTIFICATIONS_FROM_EMAIL"
            ok={Boolean(from) && !from!.includes("resend.dev")}
            value={from ? from : "Missing (using Resend's test address, which only delivers to your Resend account email)"}
          />
          <Row label="SUPABASE_SERVICE_ROLE_KEY" ok={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)} value={process.env.SUPABASE_SERVICE_ROLE_KEY ? "Set" : "Missing"} />
        </ul>

        <form action={sendTestEmail}>
          <button className="inline-flex w-full items-center justify-center rounded-xl bg-navy-500 px-4 py-3 text-sm font-semibold text-white hover:bg-navy-600">
            Send a test email to {user.email}
          </button>
        </form>

        {result && (
          <p
            className={`mt-6 whitespace-pre-wrap break-words rounded-xl border px-4 py-3 text-sm ${
              result.startsWith("SUCCESS") ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {result}
          </p>
        )}
      </div>
    </div>
  );
}
