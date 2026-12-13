import Link from "next/link";
import { Briefcase, Building2, KeyRound, MapPin } from "lucide-react";
import {
  employmentLabel,
  formatPay,
  formatPrice,
  listingHref,
  locationLabel,
  type Listing,
} from "@/lib/listings";

const typeMeta = {
  job: { icon: Briefcase, label: "Job", className: "bg-teal-50 text-teal-700" },
  sale: { icon: Building2, label: "For sale", className: "bg-orange-50 text-orange-700" },
  lease: { icon: KeyRound, label: "For lease", className: "bg-navy-50 text-navy-700" },
};

function postedAgo(createdAt: string) {
  const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  return `Posted ${days} days ago`;
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const meta = typeMeta[listing.type];
  const Icon = meta.icon;
  const pay = listing.type === "job" ? formatPay(listing) : null;
  const price = listing.type !== "job" ? formatPrice(listing) : null;

  const details =
    listing.type === "job"
      ? [listing.jobRole, employmentLabel(listing.employmentType)]
      : [
          listing.facilityType,
          listing.capacity ? `${listing.capacity}-bed capacity` : null,
          listing.type === "sale" && listing.realEstateIncluded ? "Real estate included" : null,
        ];

  return (
    <Link
      href={listingHref(listing.slug)}
      className="group flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition-all hover:shadow-lg hover:border-navy-300"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.className}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {meta.label}
        </span>
        <span className="text-xs text-ink/50">{postedAgo(listing.createdAt)}</span>
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold text-ink group-hover:text-navy-600 leading-snug">
          {listing.title}
        </h3>
        {listing.orgName && !listing.confidential && (
          <p className="text-sm text-ink/70">{listing.orgName}</p>
        )}
        {listing.confidential && <p className="text-sm text-ink/70">Confidential listing</p>}
      </div>

      <p className="flex items-center gap-1.5 text-sm text-ink/60">
        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
        {locationLabel(listing)}
      </p>

      <p className="text-sm text-ink/60">{details.filter(Boolean).join(" · ")}</p>

      {(pay || price) && <p className="mt-auto font-semibold text-ink">{pay || price}</p>}
    </Link>
  );
}
