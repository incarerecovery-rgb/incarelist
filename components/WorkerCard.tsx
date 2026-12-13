import Link from "next/link";
import { MapPin, UserRound } from "lucide-react";
import { experienceLabel, workerDisplayName, type WorkerProfile } from "@/lib/workers";

export default function WorkerCard({ worker }: { worker: WorkerProfile }) {
  return (
    <Link
      href={`/workers/${worker.slug}`}
      className="group flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition-all hover:shadow-lg hover:border-navy-300"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700">
          <UserRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-lg font-semibold text-ink group-hover:text-navy-600">{workerDisplayName(worker)}</p>
          <p className="text-sm text-ink/70">{worker.role}</p>
        </div>
      </div>
      <p className="flex items-center gap-1.5 text-sm text-ink/60">
        <MapPin className="h-4 w-4" aria-hidden="true" />
        {worker.county} County
      </p>
      <p className="text-sm text-ink/60">
        {[experienceLabel(worker.yearsExperience), worker.availability.slice(0, 3).join(", ")].filter(Boolean).join(" · ")}
      </p>
      {worker.certifications && <p className="mt-auto text-sm font-medium text-ink">{worker.certifications}</p>}
    </Link>
  );
}
