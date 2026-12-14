import ListingBoard from "@/components/ListingBoard";
import { getActiveListings } from "@/lib/data/listings";
import { CA_COUNTIES, SERVICE_CATEGORIES } from "@/lib/listings";

export const metadata = {
  title: "Services for Care Facilities & Treatment Programs in California",
  description:
    "Insurance, staffing, meals, cleaning, pharmacy, training, licensing consultants, and other services for California assisted living homes, treatment programs, and care agencies.",
  alternates: { canonical: "/services" },
};

export const revalidate = 300;

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ county?: string; category?: string }>;
}) {
  const params = await searchParams;
  const county = CA_COUNTIES.includes(params.county ?? "") ? params.county : undefined;
  const category = SERVICE_CATEGORIES.includes(params.category ?? "") ? params.category : undefined;

  const all = await getActiveListings({ types: ["service"], county });
  const listings = category ? all.filter((l) => l.serviceCategory === category) : all;

  return (
    <ListingBoard
      eyebrow="Services"
      title="Services for care businesses"
      intro="Vendors who work with California care homes, treatment programs, and agencies: insurance, staffing, meals, cleaning, pharmacy, training, consulting, and more."
      postHref="/post/service"
      postLabel="Offer your services"
      listings={listings}
      county={county}
      secondFilter={{
        name: "category",
        label: "All services",
        value: category,
        options: SERVICE_CATEGORIES.map((c) => ({ value: c, label: c })),
      }}
      emptyText={
        county || category
          ? "No services match that search yet. Try another county or service."
          : "No services listed yet. Be the first vendor here."
      }
    />
  );
}
