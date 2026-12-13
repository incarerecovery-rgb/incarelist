import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { adminSaveProvider } from "@/lib/actions/admin-directory";
import { CheckCircle2, ExternalLink } from "lucide-react";

export const metadata = { title: "Admin — Edit listing", robots: { index: false } };
export const dynamic = "force-dynamic";

const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-navy-400";

function LockBox({ field, locked }: { field: string; locked: string[] }) {
  return (
    <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-ink/60">
      <input
        type="checkbox"
        name="locked"
        value={field}
        defaultChecked={locked.includes(field)}
        className="h-3.5 w-3.5 rounded border-line"
      />
      Lock (owners and data re-imports can't change it)
    </label>
  );
}

export default async function AdminEditListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const supabase = await createClient();
  if (!supabase) notFound();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { id } = await params;
  if (!user) redirect(`/sign-in?next=/admin/directory/${id}`);
  if (!isAdminEmail(user.email)) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">You don't have access to this page.</p>
      </div>
    );
  }

  const admin = createAdminClient();
  if (!admin) notFound();

  const { data: p } = await admin
    .from("providers")
    .select("id, name, slug, address, zip, phone, website, claimed, is_premium, hidden, locked_fields, admin_note, state_id, category_id, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();

  const [{ data: state }, { data: category }] = await Promise.all([
    admin.from("states").select("slug").eq("id", p.state_id).maybeSingle(),
    admin.from("categories").select("slug, name").eq("id", p.category_id).maybeSingle(),
  ]);
  const publicPath = state && category ? `/${state.slug}/${category.slug}/${p.slug}` : null;
  const locked: string[] = p.locked_fields ?? [];
  const { saved, error } = await searchParams;

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <Link href="/admin/directory" className="text-sm font-medium text-navy-600 hover:text-navy-700">
          ← Find another listing
        </Link>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink">{p.name}</h1>
        <p className="mt-1 text-sm text-ink/60">
          {category?.name ?? "Listing"} · {p.claimed ? "Claimed by its owner" : "Not claimed"}
          {p.is_premium ? " · Premium" : ""} · last changed {new Date(p.updated_at).toLocaleDateString("en-US")}
        </p>
        {publicPath && !p.hidden && (
          <a
            href={publicPath}
            target="_blank"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-navy-600 hover:text-navy-700"
          >
            View public page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}

        {saved && (
          <p className="mt-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Saved. The public page updates within a few minutes.
          </p>
        )}
        {error && (
          <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Couldn't save: {error}. If this mentions admin_update_provider, run the admin-directory setup in Supabase.
          </p>
        )}

        <form action={adminSaveProvider} className="mt-8 space-y-6">
          <input type="hidden" name="id" value={p.id} />

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-ink mb-1.5">Name</label>
            <input id="name" name="name" defaultValue={p.name} required className={input} />
            <LockBox field="name" locked={locked} />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-ink mb-1.5">Phone</label>
            <input id="phone" name="phone" defaultValue={p.phone ?? ""} className={input} placeholder="Leave empty to show no phone" />
            <LockBox field="phone" locked={locked} />
            <p className="mt-1 text-xs text-ink/50">
              For a "remove my number" request: clear this box and tick Lock, so the number doesn't come back.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-ink mb-1.5">Street address</label>
              <input id="address" name="address" defaultValue={p.address} required className={input} />
              <LockBox field="address" locked={locked} />
            </div>
            <div>
              <label htmlFor="zip" className="block text-sm font-medium text-ink mb-1.5">ZIP</label>
              <input id="zip" name="zip" defaultValue={p.zip} required className={input} />
              <LockBox field="zip" locked={locked} />
            </div>
          </div>

          <div>
            <label htmlFor="website" className="block text-sm font-medium text-ink mb-1.5">Website</label>
            <input id="website" name="website" defaultValue={p.website ?? ""} className={input} />
            <LockBox field="website" locked={locked} />
          </div>

          <div className="rounded-2xl border border-line bg-mist p-4">
            <label className="flex items-start gap-3 text-sm text-ink">
              <input type="checkbox" name="hidden" defaultChecked={p.hidden} className="mt-0.5 h-4 w-4 rounded border-line" />
              <span>
                <span className="font-medium">Hide this listing from the site</span>
                <span className="block text-ink/60">
                  For a closed facility or a "please take us off" request. It disappears from search, its profile page,
                  and the sitemap. Nothing is deleted; untick to bring it back.
                </span>
              </span>
            </label>
            <div className="pl-7">
              <LockBox field="hidden" locked={locked} />
            </div>
          </div>

          <div>
            <label htmlFor="adminNote" className="block text-sm font-medium text-ink mb-1.5">Note for your records</label>
            <textarea
              id="adminNote"
              name="adminNote"
              rows={3}
              defaultValue={p.admin_note ?? ""}
              className={input}
              placeholder="e.g. Dec 13, 2026: phone removed at the number owner's email request. Not shown on the site."
            />
          </div>

          <button className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600">
            Save changes
          </button>
        </form>
      </div>
    </div>
  );
}
