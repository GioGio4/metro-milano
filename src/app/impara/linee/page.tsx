import Link from "next/link";
import stationsData from "@/data/stations.json";
import linesData from "@/data/lines.json";
import type { Station, Line } from "@/types/metro";
import StationLineQuiz from "@/components/metro/StationLineQuiz";

const allStations = stationsData as Station[];
const allLines    = linesData    as Line[];

export default function ImparaLineePage() {
  return (
    <div className="flex flex-col px-4 pt-12 pb-8 max-w-lg mx-auto w-full">
      <Link
        href="/impara"
        className="inline-flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-secondary mb-5 self-start transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Impara
      </Link>

      <StationLineQuiz stations={allStations} lines={allLines} />
    </div>
  );
}
