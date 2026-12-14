import { notFound } from "next/navigation";
import ListingBoard from "@/components/ListingBoard";
import { getActiveListings } from "@/lib/data/listings";
import { CA_COUNTIES, JOB_ROLES, countyFromSlug, countySlug } from "@/lib/listings";

// One page per California county, e.g. /jobs/los-angeles-county, so people
// searching "caregiver jobs in Los Angeles County" can land straight here.
export const revalidate = 300;

export function generateStaticParams() {
  return CA_COUNTIES.map((c) => ({ county: countySlug(c) }));
}

export async function generateMetadata({ params }: { params: Promise<{ county: string }> }) {
  const { county: slug } = await params;
  const county = countyFromSlug(slug);
  if (!county) return { title: "Jobs" };
  const jobs = await getActiveListings({ types: ["job"], county, limit: 1 });
  return {
    title: `Caregiver & Healthcare Jobs in ${county} County, CA`,
    description: `Caregiver, CNA, med tech, nurse, counselor, and house manager jobs at care homes, treatment programs, and home care agencies in ${county} County, California. Free to apply.`,
    alternates: { canonical: `/jobs/${slug}` },
    // Empty county pages stay out of Google until they have at least one job.
    ...(jobs.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CountyJobsPage({
  params,
  searchParams,
}: {
  params: Promise<{ county: string }>;
  searchParams: Promise<{ role?: string }>;
}) {
  const { county: slug } = await params;
  const county = countyFromSlug(slug);
  if (!county) notFound();
  const { role: roleParam } = await searchParams;
  const role = JOB_ROLES.includes(roleParam ?? "") ? roleParam : undefined;

  const listings = await getActiveListings({ types: ["job"], county, jobRole: role });

  return (
    <ListingBoard
      eyebrow={`${county} County jobs`}
      title={`Caregiver and healthcare jobs in ${county} County`}
      intro={`Openings at assisted living homes, treatment programs, sober living, and home care agencies in ${county} County. Apply straight to the employer.`}
      postHref="/post/job"
      postLabel="Post a job"
      sideLinks={[
        { href: "/ready-to-work", label: "Looking for work? Let employers find you" },
        { href: "/jobs", label: "Jobs in all of California" },
      ]}
      listings={listings}
      county={county}
      formAction="/jobs"
      secondFilter={{
        name: "role",
        label: "All roles",
        value: role,
        options: JOB_ROLES.map((r) => ({ value: r, label: r })),
      }}
      emptyText={`No open jobs in ${county} County yet. Hiring here? Post your opening free.`}
    />
  );
}
