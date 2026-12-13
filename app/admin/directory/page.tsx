import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { EyeOff, Lock, Search } from "lucide-react";

export const metadata = { title: "Admin — Edit any listing", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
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
  if (!user) redirect("/sign-in?next=/admin/directory");
  if (!isAdminEmail(user.email)) {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-ink/60">You don't have access to this page.</p>
      </div>
    );
  }

  const { q = "" } = await searchParams;
  // Accept a pasted profile link too: use its last path segment (the slug).
  const term = q.trim().replace(/^https?:\/\/[^/]+/i, "").split("/").filter(Boolean).pop() ?? "";
  const cleaned = term.replace(/[%,()]/g, " ").trim();

  const admin = createAdminClient();
  let results: any[] = [];
  if (admin && cleaned.length >= 2) {
    const like = `%${cleaned.replace(/-/g, " ").replace(/\s+/g, "%")}%`;
    const { data } = await admin
      .from("providers")
      .select("id, name, slug, address, zip, phone, claimed, hidden, locked_fields")
      .or(`name.ilike.${like},slug.ilike.%${cleaned}%,phone.ilike.%${cleaned}%`)
      .order("name", { ascending: true })
      .limit(30);
    results = data ?? [];
  }

  return (
    <div className="container-page py-16">
      <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Admin</p>
      <h1 className="font-display text-3xl font-semibold text-ink mb-2">Edit any listing</h1>
      <p className="text-ink/60 mb-8 max-w-2xl">
        Find a directory listing by name, phone number, or its profile link. Use this for correction and removal
        requests: fix or remove a detail, lock it so re-imports and owners can't change it back, or hide the listing.
      </p>

      <form method="get" className="mb-8 flex max-w-2xl gap-3 rounded-2xl bg-navy-50/60 p-3 ring-1 ring-navy-100">
        <input
          name="q"
          defaultValue={q}
          placeholder='e.g. "Freedom Detox", 310-555, or a profile link'
          className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-navy-400"
        />
        <button className="inline-flex items-center gap-2 rounded-xl bg-navy-500 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-600">
          <Search className="h-4 w-4" aria-hidden="true" />
          Find
        </button>
      </form>

      {cleaned.length >= 2 && results.length === 0 && <p className="text-ink/60">No listings match "{q}".</p>}

      {results.length > 0 && (
        <ul className="space-y-3">
          {results.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/directory/${p.id}`}
                className="flex flex-col gap-1 rounded-2xl border border-line bg-white p-5 hover:border-navy-300 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-ink">{p.name}</p>
                  <p className="text-sm text-ink/60">
                    {p.address}, {p.zip} · {p.phone || "no phone"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {p.claimed && <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">Claimed</span>}
                  {p.hidden && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-red-700">
                      <EyeOff className="h-3 w-3" aria-hidden="true" /> Hidden
                    </span>
                  )}
                  {p.locked_fields?.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-orange-800">
                      <Lock className="h-3 w-3" aria-hidden="true" /> {p.locked_fields.length} locked
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
