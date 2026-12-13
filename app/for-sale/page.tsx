import ListingBoard from "@/components/ListingBoard";
import { getActiveListings } from "@/lib/data/listings";
import { CA_COUNTIES } from "@/lib/listings";

export const metadata = {
  title: "Care Facilities & Businesses for Sale or Lease in California",
  description:
    "RCFEs, adult residential facilities, treatment programs, sober living homes, and care businesses for sale or lease in California. Owners and brokers post free.",
  alternates: { canonical: "/for-sale" },
};

export const revalidate = 300;

const KINDS = [
  { value: "sale", label: "For sale" },
  { value: "lease", label: "For lease" },
];

export default async function ForSalePage({
  searchParams,
}: {
  searchParams: Promise<{ county?: string; kind?: string }>;
}) {
  const params = await searchParams;
  const county = CA_COUNTIES.includes(params.county ?? "") ? params.county : undefined;
  const kind = params.kind === "sale" || params.kind === "lease" ? params.kind : undefined;

  const listings = await getActiveListings({ types: kind ? [kind] : ["sale", "lease"], county });

  return (
    <ListingBoard
      eyebrow="For sale & lease"
      title="Care facilities and businesses for sale or lease"
      intro="Licensed homes, treatment programs, care agencies, and buildings across California, posted by owners and brokers."
      postHref="/post"
      postLabel="List a facility"
      listings={listings}
      county={county}
      secondFilter={{ name: "kind", label: "Sale or lease", value: kind, options: KINDS }}
      emptyText={
        county || kind
          ? "Nothing matches that search yet. Try another county."
          : "No facilities listed yet. List yours free."
      }
    />
  );
}
