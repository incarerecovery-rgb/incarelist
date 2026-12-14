// Shared constants and helpers for job, for-sale, and for-lease posts.

export type ListingType = "job" | "sale" | "lease" | "service" | "event";

export const LISTING_TYPES: {
  type: ListingType;
  label: string;
  plural: string;
  postLabel: string;
  blurb: string;
}[] = [
  {
    type: "job",
    label: "Job",
    plural: "Jobs",
    postLabel: "Post a job",
    blurb: "Hire caregivers, CNAs, nurses, techs, house managers, and office staff.",
  },
  {
    type: "sale",
    label: "For sale",
    plural: "For sale",
    postLabel: "List a facility or business for sale",
    blurb: "Sell a licensed facility, a care business, or a building. Can be kept confidential.",
  },
  {
    type: "lease",
    label: "For lease",
    plural: "For lease",
    postLabel: "List a space for lease",
    blurb: "Lease out a licensed home, a facility building, or office space.",
  },
  {
    type: "service",
    label: "Service",
    plural: "Services",
    postLabel: "Offer your services",
    blurb: "Insurance, staffing, meals, cleaning, pharmacy, training, consulting, and other services for care businesses.",
  },
  {
    type: "event",
    label: "Event",
    plural: "Events",
    postLabel: "Post an event",
    blurb: "Trainings, job fairs, open houses, workshops, support groups, and networking meetups.",
  },
];

export function isListingType(value: unknown): value is ListingType {
  return value === "job" || value === "sale" || value === "lease" || value === "service" || value === "event";
}

export const POST_DAYS = 30;
export const SERVICE_DAYS = 90;

// How long a new post (or a renewal) runs. Events instead end the day after
// they happen; see eventExpiry().
export function daysForType(type: ListingType) {
  return type === "service" ? SERVICE_DAYS : POST_DAYS;
}

export const SERVICE_CATEGORIES = [
  "Insurance",
  "Staffing and recruiting",
  "Meals and catering",
  "Cleaning and laundry",
  "Pharmacy",
  "Medical supplies and equipment",
  "Licensing and compliance consulting",
  "Training and CPR classes",
  "Billing and accounting",
  "Legal",
  "Maintenance and repairs",
  "Transportation",
  "Marketing and websites",
  "Technology and software",
  "Real estate and brokers",
  "Other",
];

export const EVENT_FORMATS = [
  { value: "in_person", label: "In person" },
  { value: "online", label: "Online" },
  { value: "hybrid", label: "In person and online" },
];

export const SITE_TIME_ZONE = "America/Los_Angeles";

export const JOB_ROLES = [
  "Caregiver",
  "Certified Nursing Assistant (CNA)",
  "Home Health Aide",
  "Medication Technician",
  "Registered Nurse (RN)",
  "Licensed Vocational Nurse (LVN)",
  "Administrator",
  "House Manager",
  "Substance Use Counselor",
  "Behavioral Health Technician",
  "Therapist / Clinician",
  "Case Manager",
  "Cook / Kitchen",
  "Housekeeping",
  "Driver",
  "Office / Admin",
  "Other",
];

export const EMPLOYMENT_TYPES = [
  { value: "FULL_TIME", label: "Full-time" },
  { value: "PART_TIME", label: "Part-time" },
  { value: "PER_DIEM", label: "Per diem" },
  { value: "LIVE_IN", label: "Live-in" },
  { value: "CONTRACTOR", label: "Contract" },
];

export const PAY_UNITS = [
  { value: "hour", label: "per hour" },
  { value: "day", label: "per day" },
  { value: "month", label: "per month" },
  { value: "year", label: "per year" },
];

export const FACILITY_TYPES = [
  "RCFE (assisted living / board and care)",
  "ARF (adult residential facility)",
  "Memory care",
  "Skilled nursing facility",
  "Substance use treatment (residential)",
  "Detox",
  "Sober living",
  "Outpatient / IOP / PHP",
  "Mental health facility",
  "Home health or hospice agency",
  "Home care agency",
  "Office or clinic space",
  "Building or property",
  "Other",
];

// All 58 California counties.
export const CA_COUNTIES = [
  "Alameda", "Alpine", "Amador", "Butte", "Calaveras", "Colusa", "Contra Costa",
  "Del Norte", "El Dorado", "Fresno", "Glenn", "Humboldt", "Imperial", "Inyo",
  "Kern", "Kings", "Lake", "Lassen", "Los Angeles", "Madera", "Marin", "Mariposa",
  "Mendocino", "Merced", "Modoc", "Mono", "Monterey", "Napa", "Nevada", "Orange",
  "Placer", "Plumas", "Riverside", "Sacramento", "San Benito", "San Bernardino",
  "San Diego", "San Francisco", "San Joaquin", "San Luis Obispo", "San Mateo",
  "Santa Barbara", "Santa Clara", "Santa Cruz", "Shasta", "Sierra", "Siskiyou",
  "Solano", "Sonoma", "Stanislaus", "Sutter", "Tehama", "Trinity", "Tulare",
  "Tuolumne", "Ventura", "Yolo", "Yuba",
];

export interface Listing {
  id: string;
  type: ListingType;
  slug: string;
  title: string;
  orgName: string | null;
  county: string;
  city: string | null;
  description: string;
  jobRole: string | null;
  employmentType: string | null;
  payMin: number | null;
  payMax: number | null;
  payUnit: string | null;
  shift: string | null;
  facilityType: string | null;
  capacity: number | null;
  askingPrice: number | null;
  monthlyRent: number | null;
  realEstateIncluded: boolean | null;
  confidential: boolean;
  serviceCategory: string | null;
  serviceArea: string | null;
  eventStart: string | null;
  eventEnd: string | null;
  eventFormat: string | null;
  venue: string | null;
  repeatsWeekly: boolean;
  contactName: string | null;
  contactPhone: string | null;
  applyUrl: string | null;
  status: "active" | "removed" | "blocked";
  expiresAt: string;
  createdAt: string;
}

export const LISTING_COLUMNS =
  "id, type, slug, title, org_name, county, city, description, job_role, employment_type, pay_min, pay_max, pay_unit, shift, facility_type, capacity, asking_price, monthly_rent, real_estate_included, confidential, service_category, service_area, event_start, event_end, event_format, venue, repeats_weekly, contact_name, contact_phone, apply_url, status, expires_at, created_at";

export function toListing(row: any): Listing {
  const num = (v: any) => (v === null || v === undefined ? null : Number(v));
  return {
    id: row.id,
    type: row.type,
    slug: row.slug,
    title: row.title,
    orgName: row.org_name,
    county: row.county,
    city: row.city,
    description: row.description,
    jobRole: row.job_role,
    employmentType: row.employment_type,
    payMin: num(row.pay_min),
    payMax: num(row.pay_max),
    payUnit: row.pay_unit,
    shift: row.shift,
    facilityType: row.facility_type,
    capacity: num(row.capacity),
    askingPrice: num(row.asking_price),
    monthlyRent: num(row.monthly_rent),
    realEstateIncluded: row.real_estate_included,
    confidential: Boolean(row.confidential),
    serviceCategory: row.service_category ?? null,
    serviceArea: row.service_area ?? null,
    eventStart: row.event_start ?? null,
    eventEnd: row.event_end ?? null,
    eventFormat: row.event_format ?? null,
    venue: row.venue ?? null,
    repeatsWeekly: Boolean(row.repeats_weekly),
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    applyUrl: row.apply_url,
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

function money(n: number, unit?: string | null) {
  const whole = unit === "hour" || unit === "day" ? n % 1 !== 0 : false;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: whole ? 2 : 0,
    maximumFractionDigits: whole ? 2 : 0,
  });
}

export function formatPay(l: Pick<Listing, "payMin" | "payMax" | "payUnit">) {
  if (l.payMin === null) return null;
  const unit = PAY_UNITS.find((u) => u.value === l.payUnit)?.label ?? "";
  const range =
    l.payMax !== null && l.payMax > l.payMin
      ? `${money(l.payMin, l.payUnit)}–${money(l.payMax, l.payUnit)}`
      : money(l.payMin, l.payUnit);
  return `${range} ${unit}`.trim();
}

export function formatPrice(l: Pick<Listing, "type" | "askingPrice" | "monthlyRent">) {
  if (l.type === "sale" && l.askingPrice !== null) return money(l.askingPrice);
  if (l.type === "lease" && l.monthlyRent !== null) return `${money(l.monthlyRent)} per month`;
  return null;
}

export function employmentLabel(value: string | null) {
  return EMPLOYMENT_TYPES.find((e) => e.value === value)?.label ?? null;
}

export function locationLabel(l: Pick<Listing, "city" | "county" | "confidential">) {
  if (l.confidential || !l.city) return `${l.county} County, CA`;
  return `${l.city}, ${l.county} County`;
}

// ---- Event times -----------------------------------------------------------
// Forms send California wall-clock times ("2026-12-20T18:00"). These helpers
// convert them to real instants and back, handling daylight saving time.

function tzOffsetMs(utcMs: number, timeZone = SITE_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - utcMs;
}

// "2026-12-20T18:00" (California time) -> Date, or null if invalid.
export function californiaLocalToDate(local: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const first = guess - tzOffsetMs(guess);
  const exact = guess - tzOffsetMs(first);
  return new Date(exact);
}

// The moment an event post should disappear: midnight California time at the
// end of the event's last day.
export function eventExpiry(lastMoment: Date): Date {
  const local = new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(lastMoment); // YYYY-MM-DD
  const [y, mo, d] = local.split("-").map(Number);
  const nextDay = new Date(Date.UTC(y, mo - 1, d + 1));
  const iso = nextDay.toISOString().slice(0, 10);
  return californiaLocalToDate(`${iso}T00:00`)!;
}

// For weekly events, the next upcoming occurrence (or the first one).
export function nextEventStart(l: Pick<Listing, "eventStart" | "eventEnd" | "repeatsWeekly">, now = Date.now()) {
  if (!l.eventStart) return null;
  const start = new Date(l.eventStart).getTime();
  if (!l.repeatsWeekly) return new Date(start);
  const length = l.eventEnd ? new Date(l.eventEnd).getTime() - start : 0;
  const week = 7 * 86_400_000;
  let next = start;
  while (next + Math.max(length, 0) < now) next += week;
  return new Date(next);
}

export function formatEventWhen(l: Pick<Listing, "eventStart" | "eventEnd" | "repeatsWeekly" | "expiresAt">) {
  const start = nextEventStart(l);
  if (!start) return null;
  const tz = { timeZone: SITE_TIME_ZONE };
  const day = start.toLocaleDateString("en-US", { ...tz, weekday: "long", month: "long", day: "numeric" });
  const time = (d: Date) => d.toLocaleTimeString("en-US", { ...tz, hour: "numeric", minute: "2-digit" });
  let end = "";
  if (l.eventEnd && l.eventStart) {
    const len = new Date(l.eventEnd).getTime() - new Date(l.eventStart).getTime();
    if (len > 0 && len < 86_400_000) end = `–${time(new Date(start.getTime() + len))}`;
  }
  if (l.repeatsWeekly) {
    const weekday = start.toLocaleDateString("en-US", { ...tz, weekday: "long" });
    const until = new Date(new Date(l.expiresAt).getTime() - 1).toLocaleDateString("en-US", {
      ...tz,
      month: "short",
      day: "numeric",
    });
    return `Every ${weekday}, ${time(start)}${end} · next ${day} · until ${until}`;
  }
  return `${day}, ${time(start)}${end}`;
}

export function daysLeft(expiresAt: string) {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));
}

export function listingHref(slug: string) {
  return `/listings/${slug}`;
}

// ---- County job pages (/jobs/los-angeles-county) ---------------------------
export function countySlug(county: string) {
  return `${county.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-county`;
}

export function countyFromSlug(slug: string) {
  return CA_COUNTIES.find((c) => countySlug(c) === slug) ?? null;
}
