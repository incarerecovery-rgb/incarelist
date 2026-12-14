import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import type { Listing } from "@/lib/listings";

// The newest jobs, services, and facility posts, so the homepage shows the
// site is active. Hidden entirely until there's at least one post.
export default function LatestPosts({ listings }: { listings: Listing[] }) {
  if (listings.length === 0) return null;
  return (
    <section className="container-page py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-1">Just posted</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">Latest jobs, services, and listings</h2>
        </div>
        <Link href="/post" className="hidden sm:inline text-sm font-semibold text-orange-600 hover:text-orange-700">
          Post yours free →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link href="/jobs" className="text-navy-600 hover:text-navy-700">All jobs →</Link>
        <Link href="/services" className="text-navy-600 hover:text-navy-700">All services →</Link>
        <Link href="/for-sale" className="text-navy-600 hover:text-navy-700">For sale & lease →</Link>
      </div>
    </section>
  );
}
