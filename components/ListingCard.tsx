import Link from "next/link";
import { Briefcase, Building2, CalendarDays, KeyRound, MapPin, Wrench } from "lucide-react";
import {
  EVENT_FORMATS,
  employmentLabel,
  formatEventWhen,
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
  service: { icon: Wrench, label: "Service", className: "bg-purple-50 text-purple-700" },
  event: { icon: CalendarDays, label: "Event", className: "bg-green-50 text-green-700" },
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
  const price = listing.type === "sale" || listing.type === "lease" ? formatPrice(listing) : null;
  const when = listing.type === "event" ? formatEventWhen(listing) : null;

  const details =
    listing.type === "job"
      ? [listing.jobRole, employmentLabel(listing.employmentType)]
      : listing.type === "service"
        ? [listing.serviceCategory, listing.serviceArea ? `Serves ${listing.serviceArea}` : null]
        : listing.type === "event"
          ? [EVENT_FORMATS.find((f) => f.value === listing.eventFormat)?.label ?? null, listing.venue]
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
        {listing.type !== "event" && <span className="text-xs text-ink/50">{postedAgo(listing.createdAt)}</span>}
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

      {when && <p className="text-sm font-semibold text-green-700">{when}</p>}

      <p className="flex items-center gap-1.5 text-sm text-ink/60">
        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
        {locationLabel(listing)}
      </p>

      <p className="text-sm text-ink/60">{details.filter(Boolean).join(" · ")}</p>

      {(pay || price) && <p className="mt-auto font-semibold text-ink">{pay || price}</p>}
    </Link>
  );
}
