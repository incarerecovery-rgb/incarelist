import Link from "next/link";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  FileUser,
  HeartHandshake,
  Store,
  UserRoundPlus,
  Wrench,
} from "lucide-react";
import SearchBar from "./SearchBar";

// Picture boxes under the hero (Care.com style): one tap to each main thing
// people come here for. Drawn with icons so they load fast and stay sharp.
const CHOICES = [
  { href: "/browse", title: "Find care", note: "Licensed providers", icon: HeartHandshake, accent: UserRoundPlus, tone: "bg-teal-50 text-teal-700" },
  { href: "/jobs", title: "Find a job", note: "Care jobs near you", icon: Briefcase, accent: BadgeCheck, tone: "bg-navy-50 text-navy-600" },
  { href: "/workers", title: "Resumes", note: "Staff ready to work", icon: FileUser, accent: BadgeCheck, tone: "bg-sky-50 text-sky-700" },
  { href: "/services", title: "Services", note: "Vendors for care homes", icon: Wrench, accent: BadgeCheck, tone: "bg-purple-50 text-purple-700" },
  { href: "/for-sale", title: "Buy & sell", note: "Facilities for sale or lease", icon: Building2, accent: Store, tone: "bg-emerald-50 text-emerald-700" },
  { href: "/list-your-business", title: "List your business", note: "Free for care businesses", icon: Store, accent: BadgeCheck, tone: "bg-indigo-50 text-indigo-700" },
];

const STATS = [
  { value: "18,000+", label: "licensed California providers" },
  { value: "58", label: "counties covered" },
  { value: "$0", label: "to search or post" },
];

export default function Hero() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-navy-500 text-white">
        {/* soft background shapes */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/3 h-80 w-80 rounded-full bg-teal-400/10" />

        <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-teal-200">California's care marketplace</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
              Connecting California with quality care and care careers.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Find licensed care providers, care jobs and resumes, services for care businesses, and facilities for
              sale, all in one place.
            </p>

            <div className="mt-8 rounded-3xl bg-black/20 p-4 ring-1 ring-white/10 backdrop-blur-sm sm:p-5">
              <SearchBar />
              <dl className="mt-5 grid grid-cols-3 gap-4 px-1">
                {STATS.map((s) => (
                  <div key={s.label}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd>
                      <span className="block font-display text-2xl font-semibold sm:text-3xl">{s.value}</span>
                      <span className="block text-xs text-white/70 sm:text-sm">{s.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Illustration: what happens on InCareList, as friendly status cards */}
          <div aria-hidden="true" className="relative mx-auto hidden h-[24rem] w-[24rem] lg:block">
            <div className="absolute inset-8 rounded-full bg-white/10" />
            <div className="absolute inset-20 flex items-center justify-center rounded-full bg-white shadow-2xl">
              <HeartHandshake className="h-24 w-24 text-navy-500" strokeWidth={1.5} />
            </div>
            <div className="absolute -left-10 top-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                <Briefcase className="h-5 w-5" />
              </span>
              <span className="text-sm">
                <span className="block font-semibold">New job posted</span>
                <span className="text-ink/60">Caregiver · Glendale</span>
              </span>
            </div>
            <div className="absolute -right-10 top-[64%] flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-50 text-navy-600">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <span className="text-sm">
                <span className="block font-semibold">Facility listed</span>
                <span className="text-ink/60">6-bed RCFE · Riverside</span>
              </span>
            </div>
            <div className="absolute -bottom-2 -left-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-50 text-purple-700">
                <Wrench className="h-5 w-5" />
              </span>
              <span className="text-sm">
                <span className="block font-semibold">Service added</span>
                <span className="text-ink/60">Insurance · All of CA</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-mist">
        <div className="container-page py-12">
          <h2 className="mb-6 text-center font-display text-2xl font-semibold text-ink sm:text-3xl">
            What are you looking for?
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CHOICES.map(({ href, title, note, icon: Icon, accent: Accent, tone }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col items-center rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-line transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <span className="font-semibold text-ink group-hover:text-navy-700">{title}</span>
                <span className={`relative mt-4 flex h-24 w-24 items-center justify-center rounded-full ${tone}`}>
                  <Icon className="h-11 w-11" strokeWidth={1.6} aria-hidden="true" />
                  <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md">
                    <Accent className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-4 text-xs text-ink/60">{note}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
