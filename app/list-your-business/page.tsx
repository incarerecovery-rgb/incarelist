import Link from "next/link";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  HeartHandshake,
  Mail,
  MousePointerClick,
  Search,
  Store,
  UserRoundCheck,
  Wrench,
} from "lucide-react";

export const metadata = {
  title: "List Your Care Business Free",
  description:
    "Get your California care facility, practice, or service in front of families, staff, and other care businesses. Claim your free listing, post jobs, offer services, or list a facility for sale.",
  alternates: { canonical: "/list-your-business" },
};

const OPTIONS = [
  {
    href: "/claim",
    icon: UserRoundCheck,
    tone: "bg-teal-50 text-teal-700",
    title: "Claim or add your listing",
    body: "Already in our directory? Claim it and keep your details right. Not listed yet? Add it.",
    cta: "Get listed",
  },
  {
    href: "/post/job",
    icon: Briefcase,
    tone: "bg-navy-50 text-navy-600",
    title: "Hire staff",
    body: "Post caregiver, CNA, nurse, med tech, and manager jobs. Applications come straight to your email.",
    cta: "Post a job",
  },
  {
    href: "/post/service",
    icon: Wrench,
    tone: "bg-purple-50 text-purple-700",
    title: "Offer your services",
    body: "Insurance, staffing, meals, cleaning, pharmacy, training, consulting: reach care business owners.",
    cta: "Add your service",
  },
  {
    href: "/post/sale",
    icon: Building2,
    tone: "bg-emerald-50 text-emerald-700",
    title: "Sell or lease a facility",
    body: "List a licensed home, program, or building. Owners list free, and you can keep it confidential.",
    cta: "List a facility",
  },
];

const STEPS = [
  { icon: MousePointerClick, title: "Pick what to post", body: "A listing, a job, a service, or a facility." },
  { icon: Mail, title: "Confirm your email", body: "No password. One click and you're live." },
  { icon: HeartHandshake, title: "Hear from people", body: "Families, applicants, and buyers contact you directly." },
];

export default function ListYourBusinessPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-navy-500 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 h-96 w-96 rounded-full bg-white/5" />
        <div className="container-page relative grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-teal-200">For care businesses</p>
            <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Get found, hire staff, and grow your care business.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-white/80">
              Reach families, caregivers, and other care businesses across California. Listing is free.
            </p>
            <div className="mt-8 rounded-3xl bg-black/20 p-5 ring-1 ring-white/10 backdrop-blur-sm sm:max-w-md">
              <p className="text-white/85">
                Connect with families, fill openings, and find staff, with one simple account.
              </p>
              <Link
                href="/claim"
                className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-4 text-base font-semibold text-navy-700 transition-colors hover:bg-navy-50"
              >
                List your business free
              </Link>
            </div>
          </div>

          <div aria-hidden="true" className="relative mx-auto hidden h-80 w-80 lg:block">
            <div className="absolute inset-6 rounded-full bg-white/10" />
            <div className="absolute inset-16 flex items-center justify-center rounded-full bg-white shadow-2xl">
              <Store className="h-20 w-20 text-navy-500" strokeWidth={1.5} />
            </div>
            <div className="absolute -right-16 top-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink shadow-xl">
              <BadgeCheck className="h-5 w-5 text-teal-600" /> Verified owner
            </div>
            <div className="absolute -left-16 bottom-8 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink shadow-xl">
              <Search className="h-5 w-5 text-navy-600" /> Found in search
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-page flex flex-col items-center justify-center gap-4 py-10 text-center sm:flex-row sm:text-left">
          <p className="font-display text-2xl font-semibold text-ink">
            18,000+ California care providers are already in our directory
          </p>
          <div aria-hidden="true" className="flex -space-x-3">
            {[HeartHandshake, Building2, UserRoundCheck, Wrench].map((Icon, i) => (
              <span
                key={i}
                className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-navy-50 text-navy-600"
              >
                <Icon className="h-6 w-6" />
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-mist">
        <div className="container-page py-16">
          <h2 className="mb-2 text-center font-display text-3xl font-semibold text-ink">What would you like to do?</h2>
          <p className="mb-10 text-center text-ink/60">Everything is free while we grow. Pick one, or do them all.</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OPTIONS.map(({ href, icon: Icon, tone, title, body, cta }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-line transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <span className={`flex h-16 w-16 items-center justify-center rounded-2xl ${tone}`}>
                  <Icon className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="mt-5 font-display text-lg font-semibold text-ink">{title}</span>
                <span className="mt-2 text-sm text-ink/60">{body}</span>
                <span className="mt-6 inline-flex items-center justify-center rounded-full bg-navy-500 px-4 py-2.5 text-sm font-semibold text-white group-hover:bg-navy-600">
                  {cta}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-page py-16">
          <h2 className="mb-10 text-center font-display text-3xl font-semibold text-ink">How it works</h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="flex flex-col items-center text-center">
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-navy-500 text-white">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-teal-500 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <span className="mt-4 font-semibold text-ink">{title}</span>
                <span className="mt-1 text-sm text-ink/60">{body}</span>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <Link
              href="/claim"
              className="inline-flex items-center justify-center rounded-full bg-navy-500 px-8 py-4 text-base font-semibold text-white hover:bg-navy-600"
            >
              List your business free
            </Link>
            <p className="mt-3 text-sm text-ink/60">
              Want more visibility? <Link href="/for-providers" className="font-semibold text-navy-600 underline">See Premium benefits</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
