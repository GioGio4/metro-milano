import Link from "next/link";
import type { Station } from "@/types/metro";
import { getLineBg } from "@/lib/lineUtils";
import { LineBadge } from "@/components/ui/LineBadge";
import type { LineId } from "@/components/ui/LineBadge";

interface StationRowProps {
  station: Station;
  /** ID della linea corrente — usato per colore timeline e per filtrare i badge */
  lineId: string;
  isFirst?: boolean;
  isLast?: boolean;
}

const VALID_LINE_IDS: LineId[] = ["m1", "m2", "m3", "m4", "m5"];

export default function StationRow({
  station,
  lineId,
  isFirst = false,
  isLast = false,
}: StationRowProps) {
  const lineBg = getLineBg(lineId);
  const isInterchange = station.isInterchange;
  const isTerminal = isFirst || isLast;

  // Badge delle linee adiacenti (interscambio)
  const otherLines = isInterchange
    ? station.lines.filter(
        (l): l is LineId => l !== lineId && VALID_LINE_IDS.includes(l as LineId)
      )
    : [];

  return (
    <li>
      <Link
        href={`/fermate/${station.id}`}
        className="flex items-stretch gap-0 active:bg-surface-hi transition-colors duration-100 rounded-lg pr-3 -mx-1 px-1"
        aria-label={`Apri fermata ${station.name}`}
      >
        {/* ── Colonna timeline ── */}
        <div className="flex flex-col items-center w-8 shrink-0 py-0">

          {/* Segmento sopra il dot */}
          <div
            className="w-[3px] flex-1 rounded-full min-h-[6px]"
            style={{
              backgroundColor: isFirst ? "transparent" : lineBg,
              opacity: 0.5,
            }}
          />

          {/* Dot fermata */}
          <div
            className="rounded-full shrink-0 z-10"
            style={
              isInterchange
                ? {
                    width: 13,
                    height: 13,
                    backgroundColor: "#EEF0FA",
                    border: `2.5px solid ${lineBg}`,
                    boxShadow: `0 0 0 2px ${lineBg}30`,
                  }
                : isTerminal
                ? {
                    width: 10,
                    height: 10,
                    backgroundColor: lineBg,
                    opacity: 0.9,
                  }
                : {
                    width: 7,
                    height: 7,
                    backgroundColor: lineBg,
                    opacity: 0.6,
                  }
            }
          />

          {/* Segmento sotto il dot */}
          <div
            className="w-[3px] flex-1 rounded-full min-h-[6px]"
            style={{
              backgroundColor: isLast ? "transparent" : lineBg,
              opacity: 0.5,
            }}
          />
        </div>

        {/* ── Nome fermata + badge ── */}
        <div className="flex items-center gap-2 flex-1 min-w-0 py-2.5">
          <span
            className={`truncate text-[14px] ${
              isTerminal
                ? "font-bold text-text-primary"
                : isInterchange
                ? "font-semibold text-text-primary"
                : "font-medium text-text-secondary"
            }`}
          >
            {station.name}
          </span>

          {/* Badge linee adiacenti su fermata di interscambio */}
          {otherLines.map((l) => (
            <LineBadge key={l} line={l} size="sm" />
          ))}
        </div>
      </Link>
    </li>
  );
}
