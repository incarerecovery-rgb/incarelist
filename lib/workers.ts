// "Ready to work" profiles: caregivers and care staff letting employers
// know they're available. Only limited details are public.

export const WORKER_DAYS = 90;

export const AVAILABILITY = ["Full-time", "Part-time", "Per diem", "Live-in", "Days", "Nights", "Weekends"];

export interface WorkerProfile {
  id: string;
  slug: string;
  firstName: string;
  lastInitial: string | null;
  role: string;
  county: string;
  yearsExperience: number | null;
  certifications: string | null;
  languages: string | null;
  availability: string[];
  about: string | null;
  status: "active" | "hidden" | "blocked";
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export const WORKER_COLUMNS =
  "id, slug, first_name, last_initial, role, county, years_experience, certifications, languages, availability, about, status, expires_at, created_at, updated_at";

export function toWorker(row: any): WorkerProfile {
  return {
    id: row.id,
    slug: row.slug,
    firstName: row.first_name,
    lastInitial: row.last_initial,
    role: row.role,
    county: row.county,
    yearsExperience: row.years_experience,
    certifications: row.certifications,
    languages: row.languages,
    availability: row.availability ?? [],
    about: row.about,
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function workerDisplayName(w: Pick<WorkerProfile, "firstName" | "lastInitial">) {
  return w.lastInitial ? `${w.firstName} ${w.lastInitial}.` : w.firstName;
}

export function experienceLabel(years: number | null) {
  if (years === null) return null;
  if (years === 0) return "New to the field";
  if (years === 1) return "1 year experience";
  return `${years} years experience`;
}
