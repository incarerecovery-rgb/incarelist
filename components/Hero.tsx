import Link from "next/link";
import { Briefcase, Building2, Search, UserPlus } from "lucide-react";
import SearchBar from "./SearchBar";

const ACTIONS = [
  { href: "/browse", icon: Search, title: "Find care", body: "Search 18,000+ licensed providers" },
  { href: "/jobs", icon: Briefcase, title: "Find a job", body: "Caregiver, nurse, tech, and manager openings" },
  { href: "/post/job", icon: UserPlus, title: "Hire staff", body: "Post a job free" },
  { href: "/for-sale", icon: Building2, title: "Buy or sell a facility", body: "Facilities and businesses for sale or lease" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* signature motif: a quiet navy thread connecting points — the
          "continuum of care" this directory covers, from first therapy
          session to home health, rendered once, restrained */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-full w-full opacity-[0.5]"
        viewBox="0 0 1200 620"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M -40 520 C 160 420, 340 560, 540 460 S 900 380, 1100 470 S 1300 420, 1400 480"
          fill="none"
          stroke="#D7E1EA"
          strokeWidth="2"
        />
        {[0, 220, 440, 660, 880].map((x, i) => (
          <circle key={i} cx={x + 120} cy={460 - (i % 2 === 0 ? 40 : -20)} r="4" fill="#1E3A5F" opacity="0.35" />
        ))}
      </svg>

      <div className="container-page relative py-20 sm:py-28">
        <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-4">
          California's care marketplace
        </p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold text-ink leading-[1.05] max-w-4xl">
          Find care, hire staff, and buy or sell care facilities.
        </h1>
        <p className="mt-4 text-lg text-ink/70 max-w-2xl">
          18,000+ licensed California providers, care jobs, and facilities for sale, in one place.
          Free to search. Free to post.
        </p>

        <div className="mt-10 rounded-2xl bg-navy-50/60 p-3 shadow-lg shadow-navy-900/5 ring-1 ring-navy-100">
          <SearchBar />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIONS.map(({ href, icon: Icon, title, body }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-4 transition-all hover:border-navy-300 hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-ink group-hover:text-navy-600">{title}</span>
                <span className="block text-sm text-ink/60">{body}</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/60">
          <span>California, expanding soon</span>
          <span className="text-navy-300">·</span>
          <Link href="/claim" className="underline decoration-orange-300 underline-offset-2 hover:text-orange-600">
            Get your business listed free
          </Link>
          <span className="text-navy-300">·</span>
          <Link href="/post/service" className="underline decoration-orange-300 underline-offset-2 hover:text-orange-600">
            Offer your services
          </Link>
        </div>
      </div>
    </section>
  );
}
