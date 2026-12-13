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
  if (!isListingType(type)) notFound();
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

        {user ? (
          <ListingForm type={type} />
        ) : (
          <div className="rounded-2xl border border-line bg-mist p-6">
            <p className="text-sm text-ink/70 mb-4">
              Sign in with your email first. We'll send you a link, no password needed. Replies to your post go to
              this email.
            </p>
            <Link
              href={`/sign-in?next=${encodeURIComponent(`/post/${type}`)}`}
              className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Sign in to continue
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
