"use client";

import Link from "next/link";
import StationNeighbors from "@/components/metro/StationNeighbors";
import { LineBadge } from "@/components/ui/LineBadge";
import type { LineId } from "@/components/ui/LineBadge";
import { getLineBg } from "@/lib/lineUtils";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Station } from "@/types/metro";

// ── Shared types (must mirror page.tsx) ──────────────────────────────────────

export interface SegmentData {
  routeTerminus: [string, string];
  posIdx:   number;
  posTotal: number;
  prev: Station | null;
  next: Station | null;
}

export interface LineContextData {
  lineId:   string;
  lineName: string;
  segments: SegmentData[];
}

export interface StationDetailContentProps {
  station:      Station;
  lineContexts: LineContextData[];
  validLineIds: LineId[];
  heroGradient: string;
  totalRoutes:  number;
}

// ── Component ────────────────────────────────────────────────────────────────

export default function StationDetailContent({
  station,
  lineContexts,
  validLineIds,
  heroGradient,
  totalRoutes,
}: StationDetailContentProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col pt-12 pb-8 max-w-lg mx-auto w-full">

      {/* ── Back link ─────────────────────────────────────────── */}
      <div className="px-4 mb-4">
        <Link
          href="/cerca"
          className="inline-flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-secondary transition-colors self-start"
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
          {t("search_title")}
        </Link>
      </div>

      {/* ── Hero card ─────────────────────────────────────────── */}
      <div className="mx-4 mb-5">
        <div
          className="rounded-[20px] px-5 pt-5 pb-5 relative overflow-hidden"
          style={{ background: heroGradient }}
        >
          {/* Decorative circle */}
          <div
            className="absolute -top-8 -right-8 w-40 h-40 rounded-full opacity-[0.12] pointer-events-none"
            style={{ backgroundColor: "#ffffff" }}
            aria-hidden="true"
          />

          {/* Badges linee */}
          <div className="flex gap-1.5 mb-3">
            {validLineIds.map((lineId) => (
              <LineBadge key={lineId} line={lineId} size="md" />
            ))}
          </div>

          {/* Nome fermata */}
          <h1 className="text-[28px] font-bold text-white leading-tight tracking-tight mb-1">
            {station.name}
          </h1>

          {/* Interscambio tag */}
          {station.isInterchange && (
            <p className="text-[13px] text-white/70 font-medium">
              {t("station_interchange_tag")} · {station.lines.length} {station.lines.length === 1 ? t("lines_stops_label") : t("nav_lines").toLowerCase()}
            </p>
          )}

          {/* Info mini-cards */}
          <div className="flex gap-2 mt-4">
            <div className="flex-1 bg-black/20 rounded-[12px] px-3 py-2.5">
              <p className="text-[10px] text-white/50 font-medium uppercase tracking-wide mb-0.5">
                {t("nav_lines")}
              </p>
              <p className="text-[16px] font-bold text-white">{station.lines.length}</p>
            </div>
            <div className="flex-1 bg-black/20 rounded-[12px] px-3 py-2.5">
              <p className="text-[10px] text-white/50 font-medium uppercase tracking-wide mb-0.5">
                {t("station_type_standard")}
              </p>
              <p className="text-[14px] font-bold text-white leading-tight">
                {station.isInterchange ? t("station_type_interchange") : t("station_type_standard")}
              </p>
            </div>
            <div className="flex-1 bg-black/20 rounded-[12px] px-3 py-2.5">
              <p className="text-[10px] text-white/50 font-medium uppercase tracking-wide mb-0.5">
                {t("lines_route_plural").replace("{n}", "")}
              </p>
              <p className="text-[16px] font-bold text-white">{totalRoutes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Sezioni per linea ─────────────────────────────────── */}
      <div className="flex flex-col gap-5 px-4">
        {lineContexts.map(({ lineId, lineName, segments }) => {
          const lineBg = getLineBg(lineId);
          return (
            <section key={lineId}>

              {/* Intestazione linea */}
              <div className="flex items-center gap-2.5 mb-3">
                <div
                  className="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: lineBg }}
                >
                  <span className="text-[11px] font-bold text-white leading-none">
                    {lineName}
                  </span>
                </div>
                <span className="text-[14px] font-semibold text-text-primary">
                  {t("line_metro_prefix")} {lineName}
                </span>
              </div>

              {/* Segmenti */}
              <div className="flex flex-col gap-3">
                {segments.map((seg, i) => {
                  const posStr = t("station_position")
                    .replace("{pos}",   String(seg.posIdx))
                    .replace("{total}", String(seg.posTotal));
                  return (
                    <div key={i} className="flex flex-col gap-2">

                      {/* Terminus + posizione */}
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[12px] text-text-tertiary">
                          {seg.routeTerminus[0]}
                          <span className="mx-1 opacity-40">↔</span>
                          {seg.routeTerminus[1]}
                        </span>
                        <span className="text-[11px] text-text-tertiary/70">{posStr}</span>
                      </div>

                      <StationNeighbors
                        prev={seg.prev}
                        current={station}
                        next={seg.next}
                        lineId={lineId}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* ── CTA Quiz ──────────────────────────────────────────── */}
      <div className="px-4 mt-6">
        <Link
          href="/impara"
          className="flex items-center justify-between w-full px-4 py-3.5
                     bg-surface rounded-[16px] border border-white/[0.07]
                     hover:bg-surface-hi active:scale-[0.98] transition-all duration-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-surface-el flex items-center justify-center shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4.5 h-4.5 text-text-secondary"
                aria-hidden="true"
              >
                <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-semibold text-text-primary leading-tight">
                {t("learn_title")}
              </p>
              <p className="text-[11px] text-text-tertiary mt-0.5">
                {t("station_quiz_hint")}
              </p>
            </div>
          </div>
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
      </div>

    </div>
  );
}
