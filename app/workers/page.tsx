import Link from "next/link";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import WorkerCard from "@/components/WorkerCard";
import { CA_COUNTIES, JOB_ROLES } from "@/lib/listings";
import { WORKER_COLUMNS, toWorker, type WorkerProfile } from "@/lib/workers";

// Kept out of search engines on purpose: these are people, not businesses.
export const metadata = {
  title: "Care Staff Ready to Work",
  robots: { index: false, follow: false },
};
export const revalidate = 300;

const select =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink focus:outline-none focus:border-navy-400";

async function getWorkers(county?: string, role?: string): Promise<WorkerProfile[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  let q = createPlainClient(url, key)
    .from("worker_profiles")
    .select(WORKER_COLUMNS)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("updated_at", { ascending: false })
    .limit(200);
  if (county) q = q.eq("county", county);
  if (role) q = q.eq("role", role);
  const { data } = await q;
  return (data ?? []).map(toWorker);
}

export default async function WorkersPage({
  searchParams,
}: {
  searchParams: Promise<{ county?: string; role?: string }>;
}) {
  const params = await searchParams;
  const county = CA_COUNTIES.includes(params.county ?? "") ? params.county : undefined;
  const role = JOB_ROLES.includes(params.role ?? "") ? params.role : undefined;
  const workers = await getWorkers(county, role);

  return (
    <div className="container-page py-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div className="max-w-2xl">
          <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">For employers</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-2">Care staff ready to work</h1>
          <p className="text-ink/70">
            Caregivers and care staff across California who are looking for work now. Message them through InCareList;
            they reply from their own email.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 text-sm sm:items-end">
          <Link href="/post/job" className="inline-flex items-center rounded-full bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600">
            Post a job
          </Link>
          <Link href="/ready-to-work" className="font-semibold text-navy-600 hover:text-navy-700">
            Looking for work? Add yourself →
          </Link>
        </div>
      </div>

      <form method="get" className="mb-8 grid gap-3 rounded-2xl bg-navy-50/60 p-3 ring-1 ring-navy-100 sm:grid-cols-[1fr_1fr_auto]">
        <select name="county" defaultValue={county ?? ""} className={select} aria-label="County">
          <option value="">All counties</option>
          {CA_COUNTIES.map((c) => (
            <option key={c} value={c}>{c} County</option>
          ))}
        </select>
        <select name="role" defaultValue={role ?? ""} className={select} aria-label="Role">
          <option value="">All roles</option>
          {JOB_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button type="submit" className="rounded-xl bg-navy-500 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-600">
          Search
        </button>
      </form>

      {workers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-mist p-10 text-center">
          <p className="text-ink/70">
            {county || role ? "Nobody matches that search yet. Try another county or role." : "No profiles yet."}
          </p>
          <Link href="/ready-to-work" className="mt-4 inline-flex text-sm font-semibold text-orange-600 hover:text-orange-700">
            Looking for work? Create your free profile →
          </Link>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-ink/60">{workers.length} {workers.length === 1 ? "person" : "people"}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workers.map((w) => (
              <WorkerCard key={w.id} worker={w} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
