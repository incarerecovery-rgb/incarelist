"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { contactListingPoster } from "@/lib/actions/listings";

export default function ListingContactForm({ slug, isJob }: { slug: string; isJob: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      setResult(await contactListingPoster(formData));
    });
  }

  if (result?.ok) {
    return (
      <div className="flex gap-3 rounded-2xl border border-line bg-navy-50 p-5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-navy-600 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-ink">{result.message}</p>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-navy-400";

  return (
    <form action={handleSubmit} className="space-y-3">
      <input type="hidden" name="slug" value={slug} />
      {/* Honeypot: hidden from people, often filled in by spam bots. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="senderName" className="block text-sm font-medium text-ink mb-1.5">Your name</label>
        <input id="senderName" name="senderName" required className={input} autoComplete="name" />
      </div>
      <div>
        <label htmlFor="senderEmail" className="block text-sm font-medium text-ink mb-1.5">Email</label>
        <input id="senderEmail" name="senderEmail" type="email" required className={input} autoComplete="email" />
      </div>
      <div>
        <label htmlFor="senderPhone" className="block text-sm font-medium text-ink mb-1.5">Phone (optional)</label>
        <input id="senderPhone" name="senderPhone" type="tel" className={input} autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-ink mb-1.5">Message</label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          minLength={10}
          className={input}
          placeholder={
            isJob
              ? "A few lines about your experience, certifications, and when you can start."
              : "What you'd like to know, and how to reach you."
          }
        />
      </div>

      {result && !result.ok && <p className="text-sm text-red-700">{result.message}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {isPending ? "Sending…" : isJob ? "Apply now" : "Send message"}
      </button>
      <p className="text-xs text-ink/50">
        Your message goes straight to the poster by email. InCareList doesn't share it with anyone else.
      </p>
    </form>
  );
}
