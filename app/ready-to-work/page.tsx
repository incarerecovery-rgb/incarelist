import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import WorkerProfileForm from "@/components/WorkerProfileForm";
import { deleteWorkerProfile, renewWorkerProfile, setWorkerVisible } from "@/lib/actions/workers";
import { WORKER_COLUMNS, WORKER_DAYS, toWorker } from "@/lib/workers";
import { daysLeft } from "@/lib/listings";
import { EyeOff, ShieldCheck, Mail, Clock } from "lucide-react";

export const metadata = {
  title: "Ready to Work: Let Care Employers Find You",
  description:
    "Caregivers, CNAs, med techs, and care staff in California: create a free Ready to Work profile and let employers contact you. Your phone and email stay private.",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

const promises = [
  { icon: ShieldCheck, text: "Only your first name, last initial, county, and experience are shown." },
  { icon: Mail, text: "Employers message you through InCareList. Your email is shared only if you reply." },
  { icon: EyeOff, text: "Hide your profile anytime with one click." },
  { icon: Clock, text: `It hides itself after ${WORKER_DAYS} days unless you renew, so employers only see people still looking.` },
];

export default async function ReadyToWorkPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  const { data } =
    supabase && user
      ? await supabase.from("worker_profiles").select(WORKER_COLUMNS).eq("user_id", user.id).maybeSingle()
      : { data: null };
  const profile = data ? toWorker(data) : null;
  const left = profile ? daysLeft(profile.expiresAt) : 0;
  const live = profile?.status === "active" && left > 0;

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Ready to work</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-2">Let care employers find you</h1>
        <p className="text-ink/70 mb-6">
          A free profile for caregivers, CNAs, nurses, med techs, counselors, and care staff looking for work in
          California. You can also browse and apply to{" "}
          <Link href="/jobs" className="font-semibold text-navy-600 hover:text-navy-700">open jobs</Link>.
        </p>

        <ul className="mb-8 space-y-2 rounded-2xl bg-mist p-5">
          {promises.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3 text-sm text-ink/80">
              <Icon className="h-4 w-4 shrink-0 text-navy-600 mt-0.5" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>

        {!user ? (
          <div className="rounded-2xl border border-line bg-white p-6">
            <p className="text-sm text-ink/70 mb-4">
              Sign in with your email to start. We'll send you a link, no password needed.
            </p>
            <Link
              href={`/sign-in?next=${encodeURIComponent("/ready-to-work")}`}
              className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Sign in to create your profile
            </Link>
          </div>
        ) : (
          <>
            {profile && (
              <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">
                    {profile.status === "blocked"
                      ? "Removed by InCareList"
                      : live
                        ? `Your profile is visible · ${left} ${left === 1 ? "day" : "days"} left`
                        : profile.status === "hidden"
                          ? "Your profile is hidden"
                          : "Your profile has expired"}
                  </p>
                  {live && (
                    <Link href={`/workers/${profile.slug}`} className="text-sm font-medium text-navy-600 hover:text-navy-700">
                      See it as employers do →
                    </Link>
                  )}
                </div>
                {profile.status !== "blocked" && (
                  <div className="flex flex-wrap gap-2">
                    <form action={renewWorkerProfile}>
                      <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-navy-300">
                        {live ? `Renew ${WORKER_DAYS} days` : "Show my profile"}
                      </button>
                    </form>
                    {live && (
                      <form action={setWorkerVisible.bind(null, false)}>
                        <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-navy-300">
                          Hide
                        </button>
                      </form>
                    )}
                    <form action={deleteWorkerProfile}>
                      <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-300">
                        Delete
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
            {profile?.status !== "blocked" && <WorkerProfileForm initial={profile} />}
          </>
        )}
      </div>
    </div>
  );
}
