"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { saveWorkerProfile } from "@/lib/actions/workers";
import { CA_COUNTIES, JOB_ROLES } from "@/lib/listings";
import { AVAILABILITY, type WorkerProfile } from "@/lib/workers";

const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-navy-400";

export default function WorkerProfileForm({ initial }: { initial: WorkerProfile | null }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      setResult(await saveWorkerProfile(formData));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {result && (
        <p
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            result.ok ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {result.ok && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {result.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-ink mb-1.5">
            First name <span className="text-navy-600">*</span>
          </label>
          <input id="firstName" name="firstName" required maxLength={40} defaultValue={initial?.firstName ?? ""} className={input} />
        </div>
        <div>
          <label htmlFor="lastInitial" className="block text-sm font-medium text-ink mb-1.5">Last initial</label>
          <input id="lastInitial" name="lastInitial" maxLength={1} defaultValue={initial?.lastInitial ?? ""} className={input} />
        </div>
      </div>
      <p className="-mt-3 text-xs text-ink/50">Only your first name and last initial are shown. Never your full name.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-ink mb-1.5">
            Kind of work <span className="text-navy-600">*</span>
          </label>
          <select id="role" name="role" required defaultValue={initial?.role ?? ""} className={input}>
            <option value="">Select</option>
            {JOB_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="county" className="block text-sm font-medium text-ink mb-1.5">
            County where you want to work <span className="text-navy-600">*</span>
          </label>
          <select id="county" name="county" required defaultValue={initial?.county ?? ""} className={input}>
            <option value="">Select a county</option>
            {CA_COUNTIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="yearsExperience" className="block text-sm font-medium text-ink mb-1.5">Years of experience</label>
          <input
            id="yearsExperience"
            name="yearsExperience"
            inputMode="numeric"
            defaultValue={initial?.yearsExperience ?? ""}
            className={input}
            placeholder="e.g. 3"
          />
        </div>
        <div>
          <label htmlFor="languages" className="block text-sm font-medium text-ink mb-1.5">Languages</label>
          <input
            id="languages"
            name="languages"
            maxLength={120}
            defaultValue={initial?.languages ?? ""}
            className={input}
            placeholder="e.g. English, Spanish, Tagalog"
          />
        </div>
      </div>

      <div>
        <label htmlFor="certifications" className="block text-sm font-medium text-ink mb-1.5">Certifications and training</label>
        <input
          id="certifications"
          name="certifications"
          maxLength={300}
          defaultValue={initial?.certifications ?? ""}
          className={input}
          placeholder="e.g. CNA, RCFE caregiver training, CPR/First Aid, med tech"
        />
      </div>

      <fieldset>
        <legend className="block text-sm font-medium text-ink mb-1.5">Available for</legend>
        <div className="flex flex-wrap gap-2">
          {AVAILABILITY.map((a) => (
            <label key={a} className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink/80">
              <input
                type="checkbox"
                name="availability"
                value={a}
                defaultChecked={initial?.availability.includes(a)}
                className="h-4 w-4 rounded border-line"
              />
              {a}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="about" className="block text-sm font-medium text-ink mb-1.5">About you</label>
        <textarea
          id="about"
          name="about"
          rows={5}
          maxLength={1500}
          defaultValue={initial?.about ?? ""}
          className={input}
          placeholder="Where you've worked, what you're good at, and when you can start. Don't include your phone or email."
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {isPending ? "Saving…" : initial ? "Save changes" : "Create my free profile"}
      </button>
    </form>
  );
}
