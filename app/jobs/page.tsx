import Link from "next/link";
import ListingBoard from "@/components/ListingBoard";
import { getActiveListings } from "@/lib/data/listings";
import { CA_COUNTIES, JOB_ROLES, countySlug } from "@/lib/listings";

export const metadata = {
  title: "Caregiver & Healthcare Jobs in California",
  description:
    "Caregiver, CNA, nurse, med tech, counselor, and house manager jobs at California care facilities, treatment programs, and home care agencies. Free to apply, free to post.",
  alternates: { canonical: "/jobs" },
};

export const revalidate = 300;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ county?: string; role?: string }>;
}) {
  const params = await searchParams;
  const county = CA_COUNTIES.includes(params.county ?? "") ? params.county : undefined;
  const role = JOB_ROLES.includes(params.role ?? "") ? params.role : undefined;

  const listings = await getActiveListings({ types: ["job"], county, jobRole: role });

  const allJobs = county || role ? await getActiveListings({ types: ["job"] }) : listings;
  const countiesWithJobs = Array.from(new Set(allJobs.map((l) => l.county))).sort();

  return (
    <>
    <ListingBoard
      eyebrow="Care jobs"
      title="Healthcare and caregiver jobs in California"
      intro="Openings at assisted living homes, treatment programs, sober living, and home care agencies. Apply straight to the employer."
      postHref="/post/job"
      postLabel="Post a job"
      sideLinks={[
        { href: "/ready-to-work", label: "Looking for work? Let employers find you" },
        { href: "/workers", label: "Hiring? Browse people ready to work" },
      ]}
      listings={listings}
      county={county}
      secondFilter={{
        name: "role",
        label: "All roles",
        value: role,
        options: JOB_ROLES.map((r) => ({ value: r, label: r })),
      }}
      emptyText={
        county || role
          ? "No open jobs match that search yet. Try another county or role."
          : "No jobs posted yet. Be the first employer here."
      }
    />
    {countiesWithJobs.length > 0 && (
      <section className="container-page pb-16">
        <h2 className="font-display text-lg font-semibold text-ink mb-3">Jobs by county</h2>
        <div className="flex flex-wrap gap-2">
          {countiesWithJobs.map((c) => (
            <Link
              key={c}
              href={`/jobs/${countySlug(c)}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm text-ink/80 hover:border-navy-300 hover:text-navy-600"
            >
              {c} County
            </Link>
          ))}
        </div>
      </section>
    )}
    </>
  );
}