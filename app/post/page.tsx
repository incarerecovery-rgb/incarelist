import Link from "next/link";
import { Briefcase, Building2, KeyRound, UserRoundCheck, Wrench } from "lucide-react";

export const metadata = {
  title: "Post a Listing",
  description:
    "Post a care job, list a facility or business for sale or lease, or claim your provider profile on InCareList. Free.",
  alternates: { canonical: "/post" },
};

const choices = [
  {
    href: "/post/job",
    icon: Briefcase,
    title: "Post a job",
    body: "Hire caregivers, CNAs, nurses, med techs, counselors, and house managers.",
  },
  {
    href: "/post/sale",
    icon: Building2,
    title: "Sell a facility or business",
    body: "Licensed homes, treatment programs, agencies, and buildings. Can be confidential.",
  },
  {
    href: "/post/service",
    icon: Wrench,
    title: "Offer your services",
    body: "Insurance, staffing, meals, cleaning, pharmacy, training, consulting, and more for care businesses.",
  },
  {
    href: "/post/lease",
    icon: KeyRound,
    title: "Lease out a space",
    body: "A licensed home, facility building, or office space for rent.",
  },
  {
    href: "/claim",
    icon: UserRoundCheck,
    title: "Claim or add a provider profile",
    body: "Already in our directory? Claim it. Not listed yet? Add your practice or facility.",
  },
];

const CONFIRM_MESSAGES: Record<string, string> = {
  expired: "That confirmation link has expired (links work for 48 hours). Please post again.",
  used: "That link was already used, so your post should be live. Sign in to see it in My Listings.",
  invalid: "That confirmation link isn't valid. Please post again.",
  error: "Something went wrong publishing your post. Please try again, or sign in to post.",
};

export default async function PostPage({ searchParams }: { searchParams: Promise<{ confirm?: string }> }) {
  const { confirm } = await searchParams;
  const confirmMessage = confirm ? CONFIRM_MESSAGES[confirm] : undefined;
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-3xl">
        <p className="font-body text-sm font-semibold uppercase tracking-widest text-navy-600 mb-2">Post a listing</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-2">What would you like to post?</h1>
        <p className="text-ink/70 mb-8">
          Free while we grow, and no account needed. Jobs and facility posts run 30 days, services run 90 days, and
          you can renew anytime.
        </p>
        {confirmMessage && (
          <p className="mb-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900">
            {confirmMessage}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {choices.map(({ href, icon: Icon, title, body }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition-all hover:shadow-lg hover:border-navy-300"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-semibold text-ink group-hover:text-navy-600">{title}</span>
              <span className="text-sm text-ink/60">{body}</span>
              <span className="mt-auto text-sm font-semibold text-orange-600">Free →</span>
            </Link>
          ))}
        </div>

        <p className="mt-8 text-sm text-ink/60">
          Already posted?{" "}
          <Link href="/my-listings" className="font-semibold text-navy-600 hover:text-navy-700">
            Manage your posts in My Listings
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
