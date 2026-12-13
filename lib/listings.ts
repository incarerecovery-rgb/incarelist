// Shared constants and helpers for job, for-sale, and for-lease posts.

export type ListingType = "job" | "sale" | "lease";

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
];

export function isListingType(value: unknown): value is ListingType {
  return value === "job" || value === "sale" || value === "lease";
}

export const POST_DAYS = 30;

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
  contactName: string | null;
  contactPhone: string | null;
  applyUrl: string | null;
  status: "active" | "removed" | "blocked";
  expiresAt: string;
  createdAt: string;
}

export const LISTING_COLUMNS =
  "id, type, slug, title, org_name, county, city, description, job_role, employment_type, pay_min, pay_max, pay_unit, shift, facility_type, capacity, asking_price, monthly_rent, real_estate_included, confidential, contact_name, contact_phone, apply_url, status, expires_at, created_at";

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

export function daysLeft(expiresAt: string) {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000));
}

export function listingHref(slug: string) {
  return `/listings/${slug}`;
}
