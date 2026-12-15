import Link from "next/link";
import { CATEGORIES } from "@/lib/types";

const columns = [
  {
    title: "Behavioral Health",
    links: CATEGORIES.slice(0, 9).map((c) => ({ label: c.name, href: `/browse?category=${c.slug}` })),
  },
  {
    title: "Senior & Home Care",
    links: CATEGORIES.slice(9).map((c) => ({ label: c.name, href: `/browse?category=${c.slug}` })),
  },
  {
    title: "For Businesses",
    links: [
      { label: "List Your Business Free", href: "/list-your-business" },
      { label: "Post a Job", href: "/post/job" },
      { label: "Offer Your Services", href: "/post/service" },
      { label: "Sell or Lease a Facility", href: "/post/sale" },
      { label: "Browse Staff Ready to Work", href: "/workers" },
      { label: "Premium Benefits", href: "/for-providers" },
      { label: "My Listings", href: "/my-listings" },
      { label: "Sign In", href: "/sign-in" },
    ],
  },
  {
    title: "Find",
    links: [
      { label: "Care Providers", href: "/browse" },
      { label: "Jobs", href: "/jobs" },
      { label: "Looking for Work? Get Found", href: "/ready-to-work" },
      { label: "Services for Care Businesses", href: "/services" },
      { label: "Facilities for Sale & Lease", href: "/for-sale" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Guides", href: "/guides" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-mist mt-24">
      <div className="container-page py-14">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 md:col-span-1">
            <span className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-500 text-white font-display font-bold text-xs">
                IC
              </span>
              <span className="font-display text-lg font-semibold text-ink">InCareList</span>
            </span>
            <p className="mt-3 text-sm text-ink/60 max-w-xs">
              California's care marketplace: find providers, find or post
              care jobs, and buy, sell, or lease care facilities.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-ink mb-3">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink/60 hover:text-navy-600 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-line pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-ink/50">
            © {new Date().getFullYear()} InCareList. All rights reserved.
          </p>
          <p className="text-xs text-ink/50 max-w-lg">
            If you or someone you know is in crisis, call or text 988 to reach
            the Suicide &amp; Crisis Lifeline, available 24/7.
          </p>
        </div>
      </div>
    </footer>
  );
}
