"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Building2,
  ChevronDown,
  FileUser,
  HeartHandshake,
  KeyRound,
  Menu,
  Plus,
  Search,
  Sparkles,
  Store,
  UserRoundCheck,
  UserRoundPlus,
  Wrench,
  X,
} from "lucide-react";

type MenuItem = { label: string; href: string; description?: string; icon?: React.ComponentType<{ className?: string }> };
type NavMenu = { label: string; items: MenuItem[]; links?: { title: string; items: MenuItem[] } };

// Care.com-style menus: each top item opens a panel of clear choices.
const MENUS: NavMenu[] = [
  {
    label: "Find care",
    items: [
      { label: "Search all providers", href: "/browse", description: "18,000+ licensed California providers", icon: Search },
      { label: "Browse by category", href: "/categories", description: "Therapy, treatment, senior living, home care", icon: HeartHandshake },
    ],
    links: {
      title: "Popular",
      items: [
        { label: "Therapists", href: "/browse?category=therapists" },
        { label: "Substance use treatment", href: "/browse?category=substance-use-treatment-centers" },
        { label: "Sober living homes", href: "/browse?category=sober-living-homes" },
        { label: "Assisted living", href: "/browse?category=assisted-living-facilities" },
        { label: "Memory care", href: "/browse?category=memory-care-communities" },
        { label: "Home health agencies", href: "/browse?category=home-health-agencies" },
        { label: "Guides for families", href: "/guides" },
      ],
    },
  },
  {
    label: "Jobs",
    items: [
      { label: "Find a job", href: "/jobs", description: "Caregiver, CNA, nurse, tech, and manager openings", icon: Briefcase },
      { label: "Post a job", href: "/post/job", description: "Hire staff. Free, no account needed", icon: UserRoundPlus },
      { label: "Browse resumes", href: "/workers", description: "Care staff ready to work now", icon: FileUser },
      { label: "Add your resume", href: "/ready-to-work", description: "Let employers find you. Free", icon: UserRoundCheck },
    ],
  },
  {
    label: "Buy & sell",
    items: [
      { label: "Facilities for sale", href: "/for-sale?kind=sale", description: "Licensed homes, programs, and care businesses", icon: Building2 },
      { label: "Spaces for lease", href: "/for-sale?kind=lease", description: "Licensed homes, buildings, and offices", icon: KeyRound },
      { label: "Sell a facility", href: "/post/sale", description: "Owners list free. Can be confidential", icon: Store },
      { label: "Lease out a space", href: "/post/lease", description: "Find a tenant for your property", icon: KeyRound },
    ],
  },
  {
    label: "Services",
    items: [
      { label: "Find services", href: "/services", description: "Insurance, staffing, meals, cleaning, pharmacy, and more", icon: Wrench },
      { label: "Offer your services", href: "/post/service", description: "Reach California care businesses. Free", icon: Sparkles },
    ],
  },
  {
    label: "List your business",
    items: [
      { label: "List your business", href: "/list-your-business", description: "See everything you can do, free", icon: Store },
      { label: "Claim or add your listing", href: "/claim", description: "Already listed? Claim it. Not yet? Add it", icon: UserRoundCheck },
      { label: "Post a job", href: "/post/job", description: "Hire caregivers and care staff", icon: UserRoundPlus },
      { label: "Offer your services", href: "/post/service", description: "Get in front of care facility owners", icon: Wrench },
    ],
  },
];

function MenuPanel({ menu, onNavigate }: { menu: NavMenu; onNavigate: () => void }) {
  return (
    <div
      className={`absolute left-1/2 top-full z-50 mt-3 -translate-x-1/2 rounded-2xl border border-line bg-white p-4 shadow-2xl ${
        menu.links ? "w-[min(92vw,40rem)]" : "w-[min(92vw,26rem)]"
      }`}
    >
      <div className={`grid gap-4 ${menu.links ? "sm:grid-cols-[1.3fr_1fr]" : ""}`}>
        <ul className="space-y-1">
          {menu.items.map(({ label, href, description, icon: Icon }) => (
            <li key={href + label}>
              <Link
                href={href}
                onClick={onNavigate}
                className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-navy-50"
              >
                {Icon && (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
                <span>
                  <span className="block font-semibold text-ink">{label}</span>
                  {description && <span className="block text-sm text-ink/60">{description}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {menu.links && (
          <div className="rounded-xl bg-mist p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink/50">{menu.links.title}</p>
            <ul className="space-y-1.5">
              {menu.links.items.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} onClick={onNavigate} className="text-sm font-medium text-navy-700 hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Close menus when the page changes, on Escape, or on a click elsewhere.
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-500 font-display text-sm font-bold text-white">
            IC
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">InCareList</span>
        </Link>

        <nav ref={navRef} className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {MENUS.map((menu) => {
            const isOpen = openMenu === menu.label;
            return (
              <div
                key={menu.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(menu.label)}
                onMouseLeave={() => setOpenMenu((m) => (m === menu.label ? null : m))}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenMenu(isOpen ? null : menu.label)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${
                    isOpen ? "bg-navy-50 text-navy-700" : "text-ink/80 hover:text-navy-700"
                  }`}
                >
                  {menu.label}
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {isOpen && (
                  <>
                    {/* invisible bridge so the panel doesn't close while moving the mouse down */}
                    <div className="absolute left-0 right-0 top-full h-3" />
                    <MenuPanel menu={menu} onNavigate={() => setOpenMenu(null)} />
                  </>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="hidden text-sm font-semibold text-ink/80 hover:text-navy-700 sm:inline">
            Log in
          </Link>
          <Link
            href="/post"
            className="inline-flex items-center gap-1.5 rounded-full bg-navy-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post free
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-line bg-white px-4 py-3 lg:hidden">
          {MENUS.map((menu) => {
            const isOpen = mobileSection === menu.label;
            return (
              <div key={menu.label} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  onClick={() => setMobileSection(isOpen ? null : menu.label)}
                  className="flex w-full items-center justify-between py-3 text-left font-semibold text-ink"
                  aria-expanded={isOpen}
                >
                  {menu.label}
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {isOpen && (
                  <ul className="space-y-1 pb-3">
                    {[...menu.items, ...(menu.links?.items ?? [])].map(({ label, href }) => (
                      <li key={href + label}>
                        <Link href={href} className="block rounded-lg px-3 py-2 text-sm text-ink/80 hover:bg-navy-50">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
          <div className="flex gap-3 pt-4">
            <Link href="/sign-in" className="flex-1 rounded-full border border-line py-2 text-center text-sm font-semibold text-ink">
              Log in
            </Link>
            <Link href="/my-listings" className="flex-1 rounded-full border border-line py-2 text-center text-sm font-semibold text-ink">
              My Listings
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
