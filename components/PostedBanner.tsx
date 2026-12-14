"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

// Shown on a post right after its owner confirms it from the email link.
export default function PostedBanner() {
  const params = useSearchParams();
  if (params.get("posted") !== "1") return null;
  return (
    <div className="mb-6 flex gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
      <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
      <p>
        <span className="font-semibold">Your post is live.</span> Messages from this page go to your email. To renew
        or take it down later, <Link href="/my-listings" className="underline">sign in to My Listings</Link> with the
        same email. Share this page's link to get more replies.
      </p>
    </div>
  );
}
