"use client";

import Link from "next/link";
import type { Station } from "@/types/metro";
import { getLineBg } from "@/lib/lineUtils";
import { useI18n } from "@/components/i18n/I18nProvider";

interface StationNeighborsProps {
  prev: Station | null;
  current: Station;
  next: Station | null;
  lineId: string;
}

export default function StationNeighbors({ prev, current, next, lineId }: StationNeighborsProps) {
  const { t } = useI18n();
  const lineColor = getLineBg(lineId);

  return (
    <div
      className="rounded-[14px] overflow-hidden border border-white/[0.07] bg-surface-el text-sm"
      aria-label="Fermate vicine"
    >
      {/* ── Fermata precedente ─── */}
      <div className="flex items-center gap-3 px-3.5 py-2.5 border-b border-white/[0.07]">
        <div className="relative flex flex-col items-center self-stretch w-3 shrink-0" aria-hidden="true">
          <div className="flex-1" />
          <div className="w-2 h-2 rounded-full bg-white/20 shrink-0" />
          <div className="flex-1 w-px" style={{ backgroundColor: lineColor, opacity: 0.3 }} />
        </div>
        {prev ? (
          <Link
            href={`/fermate/${prev.id}`}
            className="min-h-10 flex items-center text-text-secondary hover:text-text-primary truncate transition-colors"
            aria-label={`Vai alla fermata precedente ${prev.name}`}
          >
            {prev.name}
          </Link>
        ) : (
          <span className="text-text-tertiary italic text-xs">{t("station_terminus")}</span>
        )}
      </div>

      {/* ── Fermata corrente ─── */}
      <div
        className="flex items-center gap-3 px-3.5 py-3 border-b border-white/[0.07]"
        style={{ backgroundColor: `${lineColor}22` }}
      >
        <div className="relative flex flex-col items-center self-stretch w-3 shrink-0" aria-hidden="true">
          <div className="flex-1 w-px" style={{ backgroundColor: lineColor, opacity: 0.3 }} />
          <div
            className="w-3 h-3 rounded-full shrink-0"
            style={{
              backgroundColor: lineColor,
              boxShadow: `0 0 0 2px var(--color-surface-el), 0 0 0 3.5px ${lineColor}`,
            }}
          />
          <div className="flex-1 w-px" style={{ backgroundColor: lineColor, opacity: 0.3 }} />
        </div>
        <span className="font-semibold text-text-primary truncate">{current.name}</span>
      </div>

      {/* ── Fermata successiva ─── */}
      <div className="flex items-center gap-3 px-3.5 py-2.5">
        <div className="relative flex flex-col items-center self-stretch w-3 shrink-0" aria-hidden="true">
          <div className="flex-1 w-px" style={{ backgroundColor: lineColor, opacity: 0.3 }} />
          <div className="w-2 h-2 rounded-full bg-white/20 shrink-0" />
          <div className="flex-1" />
        </div>
        {next ? (
          <Link
            href={`/fermate/${next.id}`}
            className="min-h-10 flex items-center text-text-secondary hover:text-text-primary truncate transition-colors"
            aria-label={`Vai alla fermata successiva ${next.name}`}
          >
            {next.name}
          </Link>
        ) : (
          <span className="text-text-tertiary italic text-xs">{t("station_terminus")}</span>
        )}
      </div>
    </div>
  );
}
