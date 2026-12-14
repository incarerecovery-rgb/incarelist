import Link from "next/link";
import { Plus } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import { CA_COUNTIES, type Listing } from "@/lib/listings";

const select =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink focus:outline-none focus:border-navy-400";

// Shared layout for the Jobs and For Sale & Lease boards. Filters are a
// plain GET form, so they work without JavaScript and each filtered view
// has its own shareable address.
export default function ListingBoard({
  eyebrow,
  title,
  intro,
  postHref,
  postLabel,
  listings,
  county,
  secondFilter,
  emptyText,
  sideLinks = [],
  formAction,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  postHref: string;
  postLabel: string;
  listings: Listing[];
  county?: string;
  secondFilter: { name: string; label: string; value?: string; options: { value: string; label: string }[] };
  emptyText: string;
  sideLinks?: { href: string; label: string }[];
  formAction?: string;
}) {
  return (
    <div className="container-page py-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div className="max-w-2xl">
          <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">{eyebrow}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-2">{title}</h1>
          <p className="text-ink/70">{intro}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 text-sm sm:items-end">
          <Link
            href={postHref}
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {postLabel}
          </Link>
          {sideLinks.map((l) => (
            <Link key={l.href} href={l.href} className="font-semibold text-navy-600 hover:text-navy-700">
              {l.label} →
            </Link>
          ))}
        </div>
      </div>

      <form method="get" action={formAction} className="mb-8 grid gap-3 rounded-2xl bg-navy-50/60 p-3 ring-1 ring-navy-100 sm:grid-cols-[1fr_1fr_auto]">
        <select name="county" defaultValue={county ?? ""} className={select} aria-label="County">
          <option value="">All counties</option>
          {CA_COUNTIES.map((c) => (
            <option key={c} value={c}>{c} County</option>
          ))}
        </select>
        <select name={secondFilter.name} defaultValue={secondFilter.value ?? ""} className={select} aria-label={secondFilter.label}>
          <option value="">{secondFilter.label}</option>
          {secondFilter.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button type="submit" className="rounded-xl bg-navy-500 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-600">
          Search
        </button>
      </form>

      {listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-mist p-10 text-center">
          <p className="text-ink/70">{emptyText}</p>
          <Link href={postHref} className="mt-4 inline-flex text-sm font-semibold text-orange-600 hover:text-orange-700">
            {postLabel} — it's free →
          </Link>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-ink/60">
            {listings.length} {listings.length === 1 ? "post" : "posts"}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
