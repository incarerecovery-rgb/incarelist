"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { createListing } from "@/lib/actions/listings";
import {
  CA_COUNTIES,
  EMPLOYMENT_TYPES,
  FACILITY_TYPES,
  JOB_ROLES,
  PAY_UNITS,
  SERVICE_CATEGORIES,
  daysForType,
  listingHref,
  type ListingType,
} from "@/lib/listings";

const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-navy-400";

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-ink mb-1.5">
      {children} {required && <span className="text-navy-600">*</span>}
    </label>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-xs text-ink/50">{children}</p>;
}

export default function ListingForm({ type, signedInEmail }: { type: ListingType; signedInEmail: string | null }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string; slug?: string; pending?: boolean } | null>(null);
  const days = daysForType(type);
  const [confidential, setConfidential] = useState(false);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await createListing(formData);
      setResult(res);
      if (!res.ok) window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (result?.ok && result.pending) {
    return (
      <div className="flex gap-3 rounded-2xl border border-line bg-navy-50 p-6">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-navy-600 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold text-ink">Check your email</p>
          <p className="mt-1 text-sm text-ink/70">{result.message}</p>
        </div>
      </div>
    );
  }

  if (result?.ok && result.slug) {
    return (
      <div className="space-y-4">
        <div className="flex gap-3 rounded-2xl border border-line bg-navy-50 p-6">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-navy-600 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-ink">Your post is live</p>
            <p className="mt-1 text-sm text-ink/70">
              It runs for {days} days, free. Replies come to the email you signed in with.
              You can renew or take it down anytime from My Listings.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={listingHref(result.slug)}
            className="inline-flex items-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
          >
            View your post
          </Link>
          <Link
            href="/my-listings"
            className="inline-flex items-center rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink hover:border-navy-300"
          >
            My Listings
          </Link>
          <Link
            href="/post"
            className="inline-flex items-center rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink hover:border-navy-300"
          >
            Post another
          </Link>
        </div>
      </div>
    );
  }

  const isJob = type === "job";
  const isService = type === "service";

  return (
    <form action={handleSubmit} className="max-w-2xl space-y-8">
      <input type="hidden" name="type" value={type} />
      {/* Honeypot: hidden from people, often filled in by spam bots. */}
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {result && !result.ok && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{result.message}</p>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          {isJob ? "The job" : isService ? "Your business" : type === "sale" ? "What's for sale" : "What's for lease"}
        </h2>

        <div>
          <Label htmlFor="title" required>Title</Label>
          <input
            id="title"
            name="title"
            required
            minLength={5}
            maxLength={120}
            className={input}
            placeholder={
              isJob
                ? "e.g. Caregiver, day shift, 6-bed assisted living"
                : isService
                  ? "e.g. Insurance for RCFEs, ARFs, and treatment centers"
                  : type === "sale"
                  ? "e.g. Licensed 6-bed RCFE with real estate"
                  : "e.g. Licensed ARF home for lease, 6 beds"
            }
          />
        </div>

        {isJob ? (
          <>
            <div>
              <Label htmlFor="orgName" required>Facility or business name</Label>
              <input id="orgName" name="orgName" required maxLength={120} className={input} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="jobRole" required>Role</Label>
                <select id="jobRole" name="jobRole" required className={input} defaultValue="">
                  <option value="">Select a role</option>
                  {JOB_ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="employmentType" required>Schedule type</Label>
                <select id="employmentType" name="employmentType" required className={input} defaultValue="">
                  <option value="">Select</option>
                  {EMPLOYMENT_TYPES.map((e) => (
                    <option key={e.value} value={e.value}>{e.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="payMin" required>Pay</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                <input id="payMin" name="payMin" required inputMode="decimal" className={input} placeholder="From, e.g. 20" />
                <input id="payMax" name="payMax" inputMode="decimal" className={input} placeholder="To (optional)" aria-label="Pay up to" />
                <select name="payUnit" required className={input} defaultValue="hour" aria-label="Pay period">
                  {PAY_UNITS.map((u) => (
                    <option key={u.value} value={u.value}>{u.label}</option>
                  ))}
                </select>
              </div>
              <Hint>California law requires a pay range in job ads for most employers. Posts with pay also get more applicants.</Hint>
            </div>
            <div>
              <Label htmlFor="shift">Shift or hours</Label>
              <input id="shift" name="shift" maxLength={120} className={input} placeholder="e.g. 7am–3pm, weekends" />
            </div>
          </>
        ) : isService ? (
          <>
            <div>
              <Label htmlFor="orgName" required>Business name</Label>
              <input id="orgName" name="orgName" required maxLength={120} className={input} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="serviceCategory" required>Kind of service</Label>
                <select id="serviceCategory" name="serviceCategory" required className={input} defaultValue="">
                  <option value="">Select</option>
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="serviceArea">Areas you serve</Label>
                <input
                  id="serviceArea"
                  name="serviceArea"
                  maxLength={200}
                  className={input}
                  placeholder="e.g. All of Southern California"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <label className="flex items-start gap-3 rounded-xl border border-line bg-mist px-4 py-3 text-sm text-ink">
              <input
                type="checkbox"
                name="confidential"
                checked={confidential}
                onChange={(e) => setConfidential(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-line text-navy-600 focus:ring-navy-400"
              />
              <span>
                <span className="font-medium">Keep this listing confidential</span>
                <span className="block text-ink/60">
                  Hides the business name and city. Buyers see the county only and contact you through the site.
                </span>
              </span>
            </label>
            {!confidential && (
              <div>
                <Label htmlFor="orgName" required={type === "sale"}>Business or facility name</Label>
                <input id="orgName" name="orgName" maxLength={120} className={input} required={type === "sale"} />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="facilityType" required>Type</Label>
                <select id="facilityType" name="facilityType" required className={input} defaultValue="">
                  <option value="">Select a type</option>
                  {FACILITY_TYPES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="capacity">Licensed capacity (beds)</Label>
                <input id="capacity" name="capacity" inputMode="numeric" className={input} placeholder="e.g. 6" />
              </div>
            </div>
            {type === "sale" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="askingPrice">Asking price</Label>
                  <input id="askingPrice" name="askingPrice" inputMode="decimal" className={input} placeholder="e.g. 250000 (optional)" />
                </div>
                <div>
                  <Label htmlFor="realEstateIncluded">Real estate included?</Label>
                  <select id="realEstateIncluded" name="realEstateIncluded" className={input} defaultValue="">
                    <option value="">Not specified</option>
                    <option value="yes">Yes, property included</option>
                    <option value="no">No, business only</option>
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <Label htmlFor="monthlyRent">Monthly rent</Label>
                <input id="monthlyRent" name="monthlyRent" inputMode="decimal" className={input} placeholder="e.g. 6800 (optional)" />
              </div>
            )}
          </>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="county" required>{isService ? "Main county" : "County"}</Label>
            <select id="county" name="county" required className={input} defaultValue="">
              <option value="">Select a county</option>
              {CA_COUNTIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          {!(confidential && (type === "sale" || type === "lease")) && (
            <div>
              <Label htmlFor="city">City</Label>
              <input id="city" name="city" maxLength={80} className={input} />
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="description" required>Description</Label>
          <textarea
            id="description"
            name="description"
            required
            minLength={20}
            maxLength={5000}
            rows={7}
            className={input}
            placeholder={
              isJob
                ? "Duties, requirements (certifications, experience, languages), benefits, and how soon you need someone."
                : isService
                  ? "What you offer care businesses, who you work with, licenses or certifications, and how to get started."
                  : "Key details buyers ask about: license status, census, staff, building, reason for selling, and terms."
            }
          />
          <Hint>
            Never include resident or patient names, health details, or photos of residents.
            {(type === "sale" || type === "lease") &&
              " Care facility licenses generally don't transfer to a buyer; buyers should confirm licensing with the state."}
          </Hint>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">How people reach you</h2>
        {signedInEmail ? (
          <p className="text-sm text-ink/60">
            Every post has a contact form that emails you at {signedInEmail}. That address is never shown. Anything
            you add below is shown publicly on the post.
          </p>
        ) : (
          <div>
            <Label htmlFor="email" required>Your email</Label>
            <input id="email" name="email" type="email" required maxLength={120} className={input} autoComplete="email" />
            <Hint>
              We'll email you a link to publish your post. Messages from the post's contact form come here too. Your
              email is never shown publicly. Anything you add below is.
            </Hint>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contactName">Contact name</Label>
            <input id="contactName" name="contactName" maxLength={80} className={input} />
          </div>
          <div>
            <Label htmlFor="contactPhone">Phone to show</Label>
            <input id="contactPhone" name="contactPhone" type="tel" maxLength={40} className={input} />
          </div>
        </div>
        <div>
          <Label htmlFor="applyUrl">
            {isJob ? "Link to apply on your website" : isService ? "Your website" : "Link to more details"}
          </Label>
          <input id="applyUrl" name="applyUrl" maxLength={300} className={input} placeholder={isJob ? "Optional, e.g. mysite.com/careers" : isService ? "Optional, e.g. yourbusiness.com" : "Optional, e.g. a broker page or photo gallery"} />
        </div>
      </section>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {isPending ? "Posting…" : signedInEmail ? "Post it free" : "Post it free (we'll email you a link)"}
        </button>
        <p className="text-xs text-ink/50">
          Free for {days} days. By posting you agree to our{" "}
          <Link href="/terms" className="underline">Terms</Link>. InCareList publishes posts; it isn't an employer, broker, or agent.
        </p>
      </div>
    </form>
  );
}
