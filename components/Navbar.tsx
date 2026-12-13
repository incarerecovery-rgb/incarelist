"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Plus, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Find Care", href: "/browse" },
  { label: "Jobs", href: "/jobs" },
  { label: "For Sale & Lease", href: "/for-sale" },
  { label: "Guides", href: "/guides" },
  { label: "For Businesses", href: "/for-providers" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-line bg-canvas/95 backdrop-blur sticky top-0 z-40">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-500 text-white font-display font-bold text-sm">
            IC
          </span>
          <span className="font-display text-xl font-semibold text-ink tracking-tight">
            InCareList
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-ink/80">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-navy-600 transition-colors">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto mr-2 flex items-center gap-3 lg:ml-0 lg:mr-0">
          <Link
            href="/sign-in"
            className="hidden sm:inline text-sm font-medium text-ink/80 hover:text-navy-600 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/post"
            className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-ink"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-canvas px-6 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block text-sm font-medium text-ink/80">
              {link.label}
            </Link>
          ))}
          <Link href="/sign-in" onClick={() => setOpen(false)} className="block text-sm font-medium text-ink/80">
            Sign In
          </Link>
          <Link href="/my-listings" onClick={() => setOpen(false)} className="block text-sm font-medium text-ink/80">
            My Listings
          </Link>
          <Link
            href="/post"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post a Listing
          </Link>
        </div>
      )}
    </header>
  );
}
