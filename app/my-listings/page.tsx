import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { removeListing, renewListing } from "@/lib/actions/listings";
import { LISTING_COLUMNS, LISTING_TYPES, daysForType, daysLeft, listingHref, toListing, type Listing } from "@/lib/listings";

export const metadata = {
  title: "My Listings",
  robots: { index: false },
};

function statusOf(l: Listing) {
  if (l.status === "blocked") return { label: "Removed by InCareList", className: "bg-red-100 text-red-700" };
  if (l.status === "removed") return { label: "Taken down", className: "bg-mist text-ink/60" };
  const left = daysLeft(l.expiresAt);
  if (left === 0) return { label: "Expired", className: "bg-orange-100 text-orange-800" };
  return { label: `Live · ${left} ${left === 1 ? "day" : "days"} left`, className: "bg-green-100 text-green-700" };
}

export default async function MyListingsPage() {
  const supabase = await createClient();
  if (!supabase) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">My Listings isn't connected to a database yet.</p>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/my-listings");

  const { data } = await supabase
    .from("listings")
    .select(LISTING_COLUMNS)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const listings = (data ?? []).map(toListing);

  return (
    <div className="container-page py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Your account</p>
          <h1 className="font-display text-3xl font-semibold text-ink">My Listings</h1>
          <p className="mt-1 text-sm text-ink/60">Replies come to {user.email}.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" className="inline-flex items-center rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-navy-300">
            Provider profiles
          </Link>
          <Link href="/ready-to-work" className="inline-flex items-center rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-navy-300">
            Ready to Work profile
          </Link>
          <Link href="/post" className="inline-flex items-center rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">
            + New post
          </Link>
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-mist p-10 text-center">
          <p className="text-ink/70">You haven't posted anything yet.</p>
          <Link href="/post" className="mt-4 inline-flex text-sm font-semibold text-orange-600 hover:text-orange-700">
            Post a job or list a facility, free →
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {listings.map((l) => {
            const status = statusOf(l);
            const isLive = l.status === "active" && daysLeft(l.expiresAt) > 0;
            return (
              <li key={l.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
                    {status.label}
                  </span>
                  <p className="mt-2 font-semibold text-ink">
                    {isLive ? (
                      <Link href={listingHref(l.slug)} className="hover:text-navy-600">{l.title}</Link>
                    ) : (
                      l.title
                    )}
                  </p>
                  <p className="text-sm text-ink/60">
                    {LISTING_TYPES.find((t) => t.type === l.type)?.label ?? l.type} · {l.county} County
                  </p>
                </div>
                {l.status !== "blocked" && (
                  <div className="flex gap-2">
                    {l.type !== "event" && (
                      <form action={renewListing.bind(null, l.id, l.expiresAt, l.type)}>
                        <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-navy-300">
                          {isLive ? `Add ${daysForType(l.type)} days` : "Renew free"}
                        </button>
                      </form>
                    )}
                    {l.status === "active" && (
                      <form action={removeListing.bind(null, l.id)}>
                        <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-300">
                          Take down
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
