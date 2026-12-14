import { createClient as createPlainClient } from "@supabase/supabase-js";
import { LISTING_COLUMNS, toListing, type Listing, type ListingType } from "@/lib/listings";

// Public reads use the plain anon client (no cookies), so these pages can
// be cached. Row-level security already hides removed and expired posts;
// the filters below repeat that so the intent is clear in the code too.
function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createPlainClient(url, anonKey);
}

export async function getActiveListings({
  types,
  county,
  jobRole,
  facilityType,
  limit = 200,
}: {
  types: ListingType[];
  county?: string;
  jobRole?: string;
  facilityType?: string;
  limit?: number;
}): Promise<Listing[]> {
  const supabase = publicClient();
  if (!supabase) return [];

  let query = supabase
    .from("listings")
    .select(LISTING_COLUMNS)
    .in("type", types)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(limit);

  if (county) query = query.eq("county", county);
  if (jobRole) query = query.eq("job_role", jobRole);
  if (facilityType) query = query.eq("facility_type", facilityType);

  const { data, error } = await query;
  if (error || !data) return [];
  return data.map(toListing);
}

export async function getListingBySlug(slug: string): Promise<Listing | null> {
  const supabase = publicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("listings")
    .select(LISTING_COLUMNS)
    .eq("slug", slug)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error || !data) return null;
  return toListing(data);
}

export async function getAllActiveListingSlugs(): Promise<
  { slug: string; createdAt: string; type: string; county: string }[]
> {
  const supabase = publicClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("listings")
    .select("slug, created_at, type, county")
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(5000);

  return (data ?? []).map((r: any) => ({ slug: r.slug, createdAt: r.created_at, type: r.type, county: r.county }));
}
