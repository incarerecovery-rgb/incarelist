import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { adminBlockWorker, adminUnblockWorker } from "@/lib/actions/workers";
import { WORKER_COLUMNS, toWorker, workerDisplayName } from "@/lib/workers";
import { daysLeft } from "@/lib/listings";

export const metadata = { title: "Admin — Ready to Work profiles", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminWorkersPage() {
  const supabase = await createClient();
  if (!supabase) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">Admin tools aren't connected to a database yet.</p>
      </div>
    );
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/admin/workers");
  if (!isAdminEmail(user.email)) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">You don't have access to this page.</p>
      </div>
    );
  }

  const admin = createAdminClient();
  const { data } = admin
    ? await admin.from("worker_profiles").select(WORKER_COLUMNS).order("created_at", { ascending: false }).limit(300)
    : { data: [] };
  const workers = (data ?? []).map(toWorker);

  return (
    <div className="container-page py-16">
      <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Admin</p>
      <h1 className="font-display text-3xl font-semibold text-ink mb-2">Ready to Work profiles</h1>
      <p className="text-ink/60 mb-8">Block fake profiles or anything inappropriate. Blocked profiles can't be revived by the person.</p>

      {workers.length === 0 ? (
        <p className="text-ink/60">No profiles yet.</p>
      ) : (
        <ul className="space-y-3">
          {workers.map((w) => {
            const live = w.status === "active" && daysLeft(w.expiresAt) > 0;
            return (
              <li key={w.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">
                    {live ? <Link href={`/workers/${w.slug}`} className="hover:text-navy-600">{workerDisplayName(w)}</Link> : workerDisplayName(w)}
                  </p>
                  <p className="text-sm text-ink/60">
                    {w.role} · {w.county} County · {w.status}
                    {w.status === "active" ? ` · ${daysLeft(w.expiresAt)} days left` : ""}
                  </p>
                </div>
                <form action={(w.status === "blocked" ? adminUnblockWorker : adminBlockWorker).bind(null, w.id)}>
                  <button
                    className={`rounded-xl border border-line px-4 py-2 text-sm font-semibold hover:border-navy-300 ${
                      w.status === "blocked" ? "text-ink" : "text-red-700"
                    }`}
                  >
                    {w.status === "blocked" ? "Unblock" : "Block"}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
