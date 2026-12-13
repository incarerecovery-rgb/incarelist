import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { adminBlockListing, adminRestoreListing } from "@/lib/actions/listings";
import { LISTING_COLUMNS, daysLeft, listingHref, toListing } from "@/lib/listings";

export const metadata = { title: "Admin — Listings", robots: { index: false } };

export default async function AdminListingsPage() {
  const supabase = await createClient();
  if (!supabase) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">Admin tools aren't connected to a database yet.</p>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/admin/listings");
  if (!isAdminEmail(user.email)) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">You don't have access to this page.</p>
      </div>
    );
  }

  const admin = createAdminClient();
  const { data } = admin
    ? await admin.from("listings").select(LISTING_COLUMNS).order("created_at", { ascending: false }).limit(300)
    : { data: [] };
  const listings = (data ?? []).map(toListing);

  return (
    <div className="container-page py-16">
      <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Admin</p>
      <h1 className="font-display text-3xl font-semibold text-ink mb-2">Jobs and for-sale posts</h1>
      <p className="text-ink/60 mb-8">
        Posts go live right away. Block anything that's spam, a scam, or includes resident or patient information.
        Blocked posts can't be revived by the poster.
      </p>

      {listings.length === 0 ? (
        <p className="text-ink/60">No posts yet.</p>
      ) : (
        <ul className="space-y-3">
          {listings.map((l) => {
            const live = l.status === "active" && daysLeft(l.expiresAt) > 0;
            return (
              <li key={l.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">
                    {live ? <Link href={listingHref(l.slug)} className="hover:text-navy-600">{l.title}</Link> : l.title}
                  </p>
                  <p className="text-sm text-ink/60">
                    {l.type} · {l.county} County · {l.status}
                    {l.status === "active" ? ` · ${daysLeft(l.expiresAt)} days left` : ""} · posted{" "}
                    {new Date(l.createdAt).toLocaleDateString("en-US")}
                  </p>
                </div>
                {l.status === "blocked" ? (
                  <form action={adminRestoreListing.bind(null, l.id)}>
                    <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-navy-300">
                      Unblock
                    </button>
                  </form>
                ) : (
                  <form action={adminBlockListing.bind(null, l.id)}>
                    <button className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-300">
                      Block
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
