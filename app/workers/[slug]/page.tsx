import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import WorkerContactForm from "@/components/WorkerContactForm";
import { WORKER_COLUMNS, experienceLabel, toWorker, workerDisplayName } from "@/lib/workers";
import { ArrowLeft, MapPin, UserRound } from "lucide-react";

export const metadata = { title: "Ready to Work Profile", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function Fact({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="rounded-xl bg-mist px-4 py-3">
      <dt className="text-xs uppercase tracking-wide text-ink/50">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{value}</dd>
    </div>
  );
}

export default async function WorkerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) notFound();

  const { data } = await createPlainClient(url, key)
    .from("worker_profiles")
    .select(WORKER_COLUMNS)
    .eq("slug", slug)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (!data) notFound();
  const w = toWorker(data);

  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return (
    <div className="container-page py-12">
      <Link href="/workers" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-600 hover:text-navy-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All people ready to work
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <article>
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <UserRound className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-semibold text-ink">{workerDisplayName(w)}</h1>
              <p className="text-lg text-ink/70">{w.role}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/60">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Wants work in {w.county} County
          </p>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <Fact label="Experience" value={experienceLabel(w.yearsExperience)} />
            <Fact label="Available for" value={w.availability.join(", ") || null} />
            <Fact label="Certifications" value={w.certifications} />
            <Fact label="Languages" value={w.languages} />
          </dl>

          {w.about && <div className="mt-8 whitespace-pre-line leading-relaxed text-ink/80">{w.about}</div>}

          <p className="mt-8 text-xs text-ink/50">
            Profiles are created by the workers themselves. InCareList doesn't check licenses or backgrounds; employers
            should verify certifications and complete required background checks before hiring.{" "}
            <Link href="/contact" className="underline">Report this profile</Link>.
          </p>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-ink mb-4">Contact {w.firstName}</h2>
            {user ? (
              <WorkerContactForm slug={w.slug} firstName={w.firstName} />
            ) : (
              <>
                <p className="text-sm text-ink/70 mb-4">
                  Sign in with your work email to message {w.firstName}. This keeps workers safe from spam and scams.
                </p>
                <Link
                  href={`/sign-in?next=${encodeURIComponent(`/workers/${w.slug}`)}`}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Sign in to contact
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
