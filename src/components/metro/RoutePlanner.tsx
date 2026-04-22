"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import linesData    from "@/data/lines.json";
import stationsData from "@/data/stations.json";
import { findDidacticPath } from "@/lib/pathfinder";
import type { Line, Station } from "@/types/metro";
import { useI18n } from "@/components/i18n/I18nProvider";
import { LineBadge } from "@/components/ui/LineBadge";
import type { LineId } from "@/components/ui/LineBadge";
import { getLineBg } from "@/lib/lineUtils";
import StationPicker from "./StationPicker";

const allLines    = linesData    as Line[];
const allStations = stationsData as Station[];
const lineMap     = new Map<string, Line>(allLines.map((l) => [l.id, l]));
const stationMap  = new Map<string, Station>(allStations.map((s) => [s.id, s]));
const VALID_LINE_IDS: LineId[] = ["m1", "m2", "m3", "m4", "m5"];

// ── Helpers ────────────────────────────────────────────────────────────────

/** Restituisce il nome del terminus nella direzione di percorrenza del segmento. */
function getSegmentDirection(lineId: string, segmentStationIds: string[]): string {
  if (segmentStationIds.length < 2) return "";
  const line = lineMap.get(lineId);
  if (!line) return "";
  const firstId = segmentStationIds[0];
  const lastId  = segmentStationIds[segmentStationIds.length - 1];
  for (const route of line.routes) {
    const firstIdx = route.stationIds.indexOf(firstId);
    const lastIdx  = route.stationIds.indexOf(lastId);
    if (firstIdx === -1 || lastIdx === -1) continue;
    return firstIdx < lastIdx ? route.terminus[1] : route.terminus[0];
  }
  return "";
}

// ── Component ──────────────────────────────────────────────────────────────

export default function RoutePlanner() {
  const { t } = useI18n();

  const sortedStations = useMemo(
    () => [...allStations].sort((a, b) => a.name.localeCompare(b.name, "it")),
    []
  );

  const [fromId,     setFromId    ] = useState("");
  const [toId,       setToId      ] = useState("");
  const [error,      setError     ] = useState<string | null>(null);
  const [result,     setResult    ] = useState<ReturnType<typeof findDidacticPath> | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  function swapStations() {
    setFromId(toId);
    setToId(fromId);
    setError(null);
    setResult(null);
  }

  function calculateRoute() {
    if (!fromId || !toId) {
      setError(t("route_missing_stations"));
      setResult(null);
      return;
    }
    if (fromId === toId) {
      setError(t("route_same_station"));
      setResult(null);
      return;
    }
    const path = findDidacticPath(fromId, toId, allLines, allStations);
    if (!path) {
      setError(t("route_not_found"));
      setResult(null);
      return;
    }
    setError(null);
    setResult(path);
    setShowDetail(false);
  }

  const fromStation = fromId ? stationMap.get(fromId) ?? null : null;
  const toStation   = toId   ? stationMap.get(toId)   ?? null : null;

  const totalStops  = result ? result.stationIds.length - 1 : 0;
  const totalChanges = result ? result.segments.length - 1 : 0;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-4">

      {/* ── Form ──────────────────────────────────────────────── */}
      <section className="rounded-[20px] border border-white/[0.07] bg-surface p-5">
        <div className="flex flex-col gap-4">

          <StationPicker
            label={t("route_from")}
            selectedId={fromId}
            onSelect={(id) => { setFromId(id); setError(null); setResult(null); }}
            stations={sortedStations}
            placeholder={t("route_from_placeholder")}
          />

          {/* Swap */}
          <div className="flex justify-center -my-1">
            <button
              type="button"
              onClick={swapStations}
              className="w-8 h-8 rounded-full bg-surface-el border border-white/[0.07]
                         flex items-center justify-center text-text-tertiary
                         hover:bg-surface-hi hover:text-text-secondary
                         active:scale-90 transition-all"
              aria-label={t("route_swap")}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-3.5 h-3.5" aria-hidden="true">
                <path d="M7 16V4m0 0L3 8m4-4l4 4" />
                <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
          </div>

          <StationPicker
            label={t("route_to")}
            selectedId={toId}
            onSelect={(id) => { setToId(id); setError(null); setResult(null); }}
            stations={sortedStations}
            placeholder={t("route_to_placeholder")}
          />

          {/* Calcola */}
          <button
            type="button"
            onClick={calculateRoute}
            disabled={!fromId || !toId}
            className="w-full min-h-[46px] rounded-[14px] bg-white
                       text-[14px] font-bold text-bg
                       disabled:opacity-30 hover:opacity-90 active:opacity-80
                       active:scale-[0.98] transition-all"
          >
            {t("route_calculate")}
          </button>
        </div>

        {/* Errore */}
        {error && (
          <p className="mt-4 text-[13px] font-semibold" style={{ color: "#F87171" }}>
            {error}
          </p>
        )}
      </section>

      {/* ── Risultato passo-passo ──────────────────────────────── */}
      {result && (
        <div className="flex flex-col gap-3">

          {/* Summary chip */}
          <div className="flex items-center gap-2 px-1">
            <span className="text-[12px] text-text-tertiary">
              {totalStops} {totalStops === 1 ? t("route_stop_singular") : t("route_stop_plural")}
              {totalChanges > 0 && (
                <> · {totalChanges} {totalChanges === 1 ? t("route_change_singular") : t("route_change_plural")}</>
              )}
            </span>
          </div>

          {/* Journey card */}
          <section
            className="rounded-[20px] border border-white/[0.07] bg-surface
                       overflow-hidden divide-y divide-white/[0.05]"
          >

            {/* Partenza */}
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-7 h-7 rounded-full bg-surface-el border border-white/[0.1]
                              flex items-center justify-center shrink-0">
                <div className="w-2 h-2 rounded-full bg-text-tertiary" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wide mb-0.5">
                  {t("route_departure")}
                </p>
                <p className="text-[14px] font-bold text-text-primary leading-tight">
                  {fromStation?.name}
                </p>
              </div>
            </div>

            {/* Segmenti */}
            {result.segments.map((segment, i) => {
              const lineId    = segment.lineId;
              const line      = lineMap.get(lineId);
              const isValid   = VALID_LINE_IDS.includes(lineId as LineId);
              const direction = getSegmentDirection(lineId, segment.stationIds);
              const stops     = segment.stationIds.length - 1;
              const lineBg    = getLineBg(lineId);

              // Fermata di cambio (prima del prossimo segmento)
              const nextSegment     = result.segments[i + 1];
              const interchangeId   = nextSegment?.stationIds[0] ?? null;
              const interchangeSt   = interchangeId ? stationMap.get(interchangeId) : null;

              return (
                <div key={`${lineId}-${i}`}>

                  {/* Step linea */}
                  <div className="flex items-center gap-3 px-4 py-4"
                       style={{ backgroundColor: `${lineBg}12` }}>
                    {/* Badge */}
                    {isValid ? (
                      <LineBadge line={lineId as LineId} size="md" />
                    ) : (
                      <div
                        className="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0"
                        style={{ backgroundColor: lineBg }}
                      >
                        <span className="text-[11px] font-bold text-white">
                          {(line?.name ?? lineId).replace("M", "")}
                        </span>
                      </div>
                    )}

                    {/* Info linea */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-bold text-text-primary leading-tight">
                        {t("line_metro_prefix")} {line?.name ?? lineId}
                      </p>
                      {direction && (
                        <p className="text-[12px] text-text-secondary mt-0.5 truncate">
                          {t("route_direction")} <span className="font-semibold">{direction}</span>
                        </p>
                      )}
                    </div>

                    {/* Stop count */}
                    <div className="shrink-0 text-right">
                      <span
                        className="text-[12px] font-semibold px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${lineBg}25`, color: lineBg }}
                      >
                        {stops} {stops === 1 ? t("route_stop_singular") : t("route_stop_plural")}
                      </span>
                    </div>
                  </div>

                  {/* Cambio linea */}
                  {interchangeSt && (
                    <div className="flex items-center gap-3 px-4 py-3 bg-surface-el">
                      <div className="w-7 h-7 rounded-[8px] bg-surface border border-white/[0.07]
                                      flex items-center justify-center shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                          className="w-3.5 h-3.5 text-text-tertiary" aria-hidden="true">
                          <path d="M7 16V4m0 0L3 8m4-4l4 4" />
                          <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wide mb-0.5">
                          {t("route_change_line")}
                        </p>
                        <p className="text-[13px] font-semibold text-text-primary">
                          {interchangeSt.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Arrivo */}
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                   style={{ backgroundColor: "#4ADE8033" }}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="#4ADE80" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                  className="w-3.5 h-3.5" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wide mb-0.5">
                  {t("route_destination_label")}
                </p>
                <p className="text-[14px] font-bold text-text-primary leading-tight">
                  {toStation?.name}
                </p>
              </div>
              {toStation && (
                <Link
                  href={`/fermate/${toStation.id}`}
                  className="ml-auto shrink-0 text-[11px] font-semibold text-text-tertiary
                             hover:text-text-secondary transition-colors"
                  aria-label={`Dettaglio ${toStation.name}`}
                >
                  {t("route_detail_link")}
                </Link>
              )}
            </div>
          </section>

          {/* Espandi fermate */}
          <button
            type="button"
            onClick={() => setShowDetail((v) => !v)}
            className="flex items-center justify-between w-full px-4 py-3
                       rounded-[14px] border border-white/[0.07] bg-surface
                       hover:bg-surface-hi active:scale-[0.98] transition-all"
          >
            <span className="text-[13px] font-semibold text-text-secondary">
              {showDetail ? t("route_hide_stops") : t("route_show_stops")} ({totalStops} {totalStops === 1 ? t("route_stop_singular") : t("route_stop_plural")})
            </span>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
              className={`w-3.5 h-3.5 text-text-tertiary transition-transform ${showDetail ? "rotate-180" : ""}`}
              aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {/* Lista completa fermate */}
          {showDetail && (
            <section className="rounded-[18px] border border-white/[0.07] bg-surface p-4">
              <ol className="flex flex-col">
                {result.stationIds.map((stationId, index) => {
                  const station     = stationMap.get(stationId);
                  const isFirst     = index === 0;
                  const isLast      = index === result.stationIds.length - 1;
                  const isInterchange = result.interchangeStationIds.includes(stationId);

                  // Colore del segmento corrente
                  const segment  = result.segments.find((seg) => seg.stationIds.includes(stationId));
                  const dotColor = segment ? getLineBg(segment.lineId) : "#555A75";

                  return (
                    <li key={`${stationId}-${index}`} className="flex items-stretch gap-3">
                      {/* Timeline */}
                      <div className="flex flex-col items-center w-5 shrink-0 py-0.5">
                        <div
                          className="w-px flex-1"
                          style={{ backgroundColor: isFirst ? "transparent" : dotColor, opacity: 0.3 }}
                        />
                        <div
                          className={`rounded-full shrink-0 ${
                            isFirst || isLast ? "w-3 h-3" : isInterchange ? "w-2.5 h-2.5" : "w-1.5 h-1.5"
                          }`}
                          style={{
                            backgroundColor: isFirst || isLast ? dotColor : isInterchange ? "#EEF0FA" : dotColor,
                            boxShadow: (isFirst || isLast)
                              ? `0 0 0 2px var(--color-surface), 0 0 0 3.5px ${dotColor}`
                              : undefined,
                            opacity: 0.9,
                          }}
                        />
                        <div
                          className="w-px flex-1"
                          style={{ backgroundColor: isLast ? "transparent" : dotColor, opacity: 0.3 }}
                        />
                      </div>

                      {/* Nome */}
                      <div className={`flex items-center py-1.5 min-h-[30px] ${isFirst || isLast ? "py-2" : ""}`}>
                        <span
                          className={`text-[13px] leading-tight ${
                            isFirst || isLast
                              ? "font-bold text-text-primary"
                              : isInterchange
                              ? "font-semibold text-text-primary"
                              : "text-text-secondary"
                          }`}
                        >
                          {station?.name ?? stationId}
                        </span>
                        {isInterchange && !isFirst && !isLast && (
                          <span className="ml-2 text-[10px] text-text-tertiary">{t("route_interchange_dot")}</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
