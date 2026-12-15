import Link from "next/link";
import { Briefcase, Building2, UserRoundCheck, Wrench } from "lucide-react";

// One clear pitch for every kind of care business: get listed, hire, offer
// services, or sell. Everything starts free.
const points = [
  { icon: UserRoundCheck, label: "Get your facility or practice listed", href: "/claim" },
  { icon: Briefcase, label: "Post job openings", href: "/post/job" },
  { icon: Wrench, label: "Offer your services to care homes", href: "/post/service" },
  { icon: Building2, label: "Sell or lease a facility", href: "/post/sale" },
];

export default function ForProvidersTeaser() {
  return (
    <section className="container-page py-16">
      <div className="rounded-3xl bg-navy-50 px-6 py-12 sm:px-12 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">
              For care businesses
            </p>
            <h2 className="font-display text-3xl font-semibold text-ink max-w-md">
              Get listed, hire staff, and find clients. Free.
            </h2>
            <p className="mt-4 text-ink/70 max-w-md">
              Already in our directory? Claim your listing in 2 minutes. Not listed yet? Add it. Then post jobs,
              offer your services, or list a facility for sale, all from one account.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/list-your-business"
                className="inline-flex items-center justify-center rounded-xl bg-navy-500 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-600 transition-colors"
              >
                Get listed free
              </Link>
              <Link
                href="/for-providers"
                className="inline-flex items-center justify-center rounded-xl border border-navy-300 px-5 py-3 text-sm font-semibold text-navy-700 hover:bg-navy-100 transition-colors"
              >
                See Premium benefits
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {points.map(({ icon: Icon, label, href }) => (
              <Link
                key={label}
                href={href}
                className="flex items-center gap-3 rounded-xl bg-white p-4 transition-shadow hover:shadow-md"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-600">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-ink">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
