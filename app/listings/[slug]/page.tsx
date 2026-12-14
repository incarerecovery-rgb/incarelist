import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, Building2, CalendarDays, ExternalLink, KeyRound, MapPin, Phone, User, Wrench } from "lucide-react";
import { Suspense } from "react";
import ListingContactForm from "@/components/ListingContactForm";
import PostedBanner from "@/components/PostedBanner";
import { getListingBySlug } from "@/lib/data/listings";
import {
  EVENT_FORMATS,
  employmentLabel,
  formatEventWhen,
  nextEventStart,
  formatPay,
  formatPrice,
  locationLabel,
  type Listing,
} from "@/lib/listings";

export const revalidate = 300;

const typeMeta = {
  job: { icon: Briefcase, label: "Job", back: { href: "/jobs", label: "All jobs" } },
  sale: { icon: Building2, label: "For sale", back: { href: "/for-sale", label: "All facilities for sale or lease" } },
  lease: { icon: KeyRound, label: "For lease", back: { href: "/for-sale?kind=lease", label: "All spaces for lease" } },
  service: { icon: Wrench, label: "Service", back: { href: "/services", label: "All services" } },
  event: { icon: CalendarDays, label: "Event", back: { href: "/events", label: "All events" } },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Post not found", robots: { index: false } };

  const where = locationLabel(listing);
  const title =
    listing.type === "job"
      ? `${listing.title} — ${listing.orgName ?? "Job"}, ${where}`
      : `${listing.title} — ${typeMeta[listing.type].label}, ${where}`;

  return {
    title,
    description: listing.description.slice(0, 155),
    alternates: { canonical: `/listings/${listing.slug}` },
    openGraph: { title, description: listing.description.slice(0, 155) },
  };
}

// Structured data so Google can show the post in its own job search.
// https://developers.google.com/search/docs/appearance/structured-data/job-posting
function jobPostingJsonLd(l: Listing) {
  const salary =
    l.payMin !== null
      ? {
          "@type": "MonetaryAmount",
          currency: "USD",
          value: {
            "@type": "QuantitativeValue",
            ...(l.payMax !== null && l.payMax > l.payMin
              ? { minValue: l.payMin, maxValue: l.payMax }
              : { value: l.payMin }),
            unitText: (l.payUnit ?? "hour").toUpperCase(),
          },
        }
      : undefined;

  return {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: l.title,
    description: l.description.replace(/\n/g, "<br>"),
    datePosted: l.createdAt,
    validThrough: l.expiresAt,
    employmentType: l.employmentType === "LIVE_IN" ? "FULL_TIME" : l.employmentType ?? undefined,
    hiringOrganization: { "@type": "Organization", name: l.orgName ?? "Employer" },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        ...(l.city ? { addressLocality: l.city } : {}),
        addressRegion: "CA",
        addressCountry: "US",
      },
    },
    baseSalary: salary,
    directApply: true,
  };
}

// Structured data so Google can show the event in event search results.
function eventJsonLd(l: Listing) {
  const start = nextEventStart(l);
  if (!start) return null;
  const length = l.eventEnd && l.eventStart ? new Date(l.eventEnd).getTime() - new Date(l.eventStart).getTime() : 0;
  const online = l.eventFormat === "online";
  const place = {
    "@type": "Place",
    name: l.venue ?? l.orgName ?? "Event location",
    address: {
      "@type": "PostalAddress",
      ...(l.city ? { addressLocality: l.city } : {}),
      addressRegion: "CA",
      addressCountry: "US",
    },
  };
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: l.title,
    description: l.description,
    startDate: start.toISOString(),
    ...(length > 0 ? { endDate: new Date(start.getTime() + length).toISOString() } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online
      ? "https://schema.org/OnlineEventAttendanceMode"
      : l.eventFormat === "hybrid"
        ? "https://schema.org/MixedEventAttendanceMode"
        : "https://schema.org/OfflineEventAttendanceMode",
    location: online ? { "@type": "VirtualLocation", url: l.applyUrl ?? "https://incarelist.com" } : place,
    ...(l.orgName ? { organizer: { "@type": "Organization", name: l.orgName } } : {}),
  };
}

function Fact({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="rounded-xl bg-mist px-4 py-3">
      <dt className="text-xs uppercase tracking-wide text-ink/50">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{value}</dd>
    </div>
  );
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const meta = typeMeta[listing.type];
  const Icon = meta.icon;
  const isJob = listing.type === "job";

  const isSaleOrLease = listing.type === "sale" || listing.type === "lease";
  const facts =
    listing.type === "job"
      ? [
          { label: "Pay", value: formatPay(listing) },
          { label: "Role", value: listing.jobRole },
          { label: "Schedule", value: employmentLabel(listing.employmentType) },
          { label: "Shift", value: listing.shift },
        ]
      : listing.type === "service"
        ? [
            { label: "Service", value: listing.serviceCategory },
            { label: "Serves", value: listing.serviceArea },
          ]
        : listing.type === "event"
          ? [
              { label: "When", value: formatEventWhen(listing) },
              { label: "Format", value: EVENT_FORMATS.find((f) => f.value === listing.eventFormat)?.label ?? null },
              { label: "Where", value: listing.venue },
            ]
          : [
              { label: listing.type === "sale" ? "Asking price" : "Rent", value: formatPrice(listing) },
              { label: "Type", value: listing.facilityType },
              { label: "Licensed capacity", value: listing.capacity ? `${listing.capacity} beds` : null },
              {
                label: "Real estate",
                value:
                  listing.type === "sale" && listing.realEstateIncluded !== null
                    ? listing.realEstateIncluded
                      ? "Included"
                      : "Business only"
                    : null,
              },
            ];
  const ld = isJob ? jobPostingJsonLd(listing) : listing.type === "event" ? eventJsonLd(listing) : null;
  const contactHeading = isJob
    ? "Apply for this job"
    : listing.type === "service"
      ? "Contact this business"
      : listing.type === "event"
        ? "Contact the organizer"
        : "Contact the seller";
  const posterLabel = isJob
    ? "employer"
    : listing.type === "service"
      ? "business"
      : listing.type === "event"
        ? "organizer"
        : "owner or broker";

  return (
    <div className="container-page py-12">
      {ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
        />
      )}

      <Suspense fallback={null}>
        <PostedBanner />
      </Suspense>

      <Link href={meta.back.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-600 hover:text-navy-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {meta.back.label}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <article>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {meta.label}
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">{listing.title}</h1>
          <p className="mt-2 text-lg text-ink/70">
            {listing.confidential ? "Confidential listing" : listing.orgName}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/60">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {locationLabel(listing)}
          </p>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {facts.map((f) => (
              <Fact key={f.label} label={f.label} value={f.value} />
            ))}
          </dl>

          <div className="mt-8 whitespace-pre-line leading-relaxed text-ink/80">{listing.description}</div>

          {isSaleOrLease && (
            <p className="mt-8 rounded-xl border border-line bg-mist p-4 text-sm text-ink/70">
              Care facility licenses generally don't transfer to a buyer. Confirm licensing requirements with the
              California Department of Social Services or Department of Health Care Services before you buy or lease.
            </p>
          )}

          <p className="mt-8 text-xs text-ink/50">
            Posted by the {posterLabel}. InCareList publishes posts but isn't the employer, broker, agent, or
            organizer, and doesn't endorse any business. Something wrong with this post?{" "}
            <Link href="/contact" className="underline">Report it</Link>.
          </p>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {(listing.contactName || listing.contactPhone || listing.applyUrl) && (
            <div className="space-y-3 rounded-2xl border border-line bg-white p-5">
              {listing.contactName && (
                <p className="flex items-center gap-2 text-sm text-ink">
                  <User className="h-4 w-4 text-ink/50" aria-hidden="true" />
                  {listing.contactName}
                </p>
              )}
              {listing.contactPhone && (
                <a href={`tel:${listing.contactPhone}`} className="flex items-center gap-2 text-sm font-medium text-navy-600 hover:text-navy-700">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {listing.contactPhone}
                </a>
              )}
              {listing.applyUrl && (
                <a
                  href={listing.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="flex items-center gap-2 text-sm font-medium text-navy-600 hover:text-navy-700"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  {isJob ? "Apply on their website" : listing.type === "event" ? "Event details or registration" : "Visit their website"}
                </a>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-ink mb-4">{contactHeading}</h2>
            <ListingContactForm slug={listing.slug} isJob={isJob} />
          </div>
        </aside>
      </div>
    </div>
  );
}
