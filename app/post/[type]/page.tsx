import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ListingForm from "@/components/ListingForm";
import { LISTING_TYPES, isListingType } from "@/lib/listings";

export const metadata = {
  title: "Post a Listing",
  robots: { index: false },
};

export default async function PostTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  // Events are built but switched off for now.
  if (!isListingType(type) || type === "event") notFound();
  const meta = LISTING_TYPES.find((t) => t.type === type)!;

  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <Link href="/post" className="text-sm font-medium text-navy-600 hover:text-navy-700">
          ← Back to posting options
        </Link>
        <p className="mt-6 font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Free post</p>
        <h1 className="font-display text-3xl font-semibold text-ink mb-2">{meta.postLabel}</h1>
        <p className="text-ink/70 mb-8">{meta.blurb}</p>

        {!user && (
          <p className="mb-6 rounded-xl bg-mist px-4 py-3 text-sm text-ink/70">
            No account needed. Fill this out, and we'll email you a link to publish it. Already posted before?{" "}
            <Link
              href={`/sign-in?next=${encodeURIComponent(`/post/${type}`)}`}
              className="font-semibold text-navy-600 hover:text-navy-700"
            >
              Sign in
            </Link>{" "}
            to post instantly and manage your posts.
          </p>
        )}
        <ListingForm type={type} signedInEmail={user?.email ?? null} />
      </div>
    </div>
  );
}
