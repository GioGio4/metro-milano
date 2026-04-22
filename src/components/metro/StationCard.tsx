import Link from "next/link";
import type { Station } from "@/types/metro";
import { LineBadge } from "@/components/ui/LineBadge";
import type { LineId } from "@/components/ui/LineBadge";

/*
 * LineColorMap è rimasto qui solo per retrocompatibilità
 * col codice che lo importava. Sarà rimosso dopo la
 * migrazione completa di StationSearch.
 * @deprecated — usa lineUtils direttamente
 */
export interface LineColorMap {
  [lineId: string]: { color: string; textColor: string };
}

interface StationCardProps {
  station: Station;
}

const VALID_LINE_IDS: LineId[] = ["m1", "m2", "m3", "m4", "m5"];

export default function StationCard({ station }: StationCardProps) {
  const validLines = station.lines.filter(
    (l): l is LineId => VALID_LINE_IDS.includes(l as LineId)
  );

  return (
    <Link
      href={`/fermate/${station.id}`}
      className="flex items-center gap-3 px-4 py-3 min-h-[52px]
                 active:bg-surface-hi hover:bg-surface-hi/50
                 transition-colors duration-100 focus-visible:outline-none"
      aria-label={`Apri fermata ${station.name}`}
    >
      {/* Badge linee */}
      <div className="flex gap-1 shrink-0" aria-label="Linee fermata">
        {validLines.map((lineId) => (
          <LineBadge key={lineId} line={lineId} size="sm" />
        ))}
      </div>

      {/* Nome fermata */}
      <span className="flex-1 text-[14px] font-semibold text-text-primary truncate">
        {station.name}
      </span>

      {/* Indicatore interscambio */}
      {station.isInterchange && (
        <span
          className="shrink-0 text-[10px] font-bold text-text-tertiary"
          aria-label="Interscambio"
        >
          ↔
        </span>
      )}

      {/* Chevron */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5 text-text-tertiary shrink-0"
        aria-hidden="true"
      >
        <path d="M9 18l6-6-6-6" />
      </svg>
    </Link>
  );
}
