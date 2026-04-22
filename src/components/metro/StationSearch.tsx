"use client";

import { useState } from "react";
import type { Station } from "@/types/metro";
import StationCard from "./StationCard";
import { FilterChip } from "@/components/ui/FilterChip";
import type { LineId } from "@/components/ui/LineBadge";
import { useI18n } from "@/components/i18n/I18nProvider";

// Retrocompatibilità — verrà rimosso insieme a LineColorMap in StationCard
export type { LineColorMap } from "./StationCard";

interface StationSearchProps {
  stations: Station[];
}

const LINE_FILTERS: { id: LineId; label: string }[] = [
  { id: "m1", label: "M1" },
  { id: "m2", label: "M2" },
  { id: "m3", label: "M3" },
  { id: "m4", label: "M4" },
  { id: "m5", label: "M5" },
];

export default function StationSearch({ stations }: StationSearchProps) {
  const { t } = useI18n();
  const [query,           setQuery          ] = useState("");
  const [activeLineFilter, setActiveLineFilter] = useState<LineId | null>(null);

  const q = query.trim().toLowerCase();

  // 1. Filtra per linea (se attiva)
  // 2. Filtra per query testuale
  // 3. Ordine alfabetico
  const filtered = stations
    .filter((s) => !activeLineFilter || s.lines.includes(activeLineFilter))
    .filter((s) => !q || s.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name, "it"));

  function handleLineFilter(lineId: LineId) {
    setActiveLineFilter((prev) => (prev === lineId ? null : lineId));
  }

  return (
    <div className="flex flex-col gap-3" role="search" aria-label="Ricerca fermate">

      {/* ── Search bar ────────────────────────────────────── */}
      <div className="px-4">
        <div
          className="flex items-center gap-2.5 h-[46px] px-3.5
                     bg-surface rounded-[14px] border border-white/[0.07]
                     focus-within:border-white/[0.2] transition-colors"
        >
          {/* Icona search */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 text-text-tertiary shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          {/* Input */}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search_placeholder")}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Cerca fermata"
            className="flex-1 bg-transparent text-[14px] text-text-primary
                       placeholder:text-text-tertiary outline-none min-w-0"
          />

          {/* Clear */}
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="w-8 h-8 flex items-center justify-center
                         text-text-tertiary hover:text-text-secondary transition-colors shrink-0"
              aria-label={t("search_clear")}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Filter chips linea ────────────────────────────── */}
      <div
        className="flex gap-2 overflow-x-auto scrollbar-none px-4"
        role="group"
        aria-label="Filtra per linea"
      >
        {/* Chip "Tutte" */}
        <FilterChip
          label={t("filter_all")}
          active={activeLineFilter === null}
          onClick={() => setActiveLineFilter(null)}
        />
        {/* Chip M1–M5 */}
        {LINE_FILTERS.map(({ id, label }) => (
          <FilterChip
            key={id}
            label={label}
            line={id}
            active={activeLineFilter === id}
            onClick={() => handleLineFilter(id)}
          />
        ))}
      </div>

      {/* ── Risultati ─────────────────────────────────────── */}
      {filtered.length > 0 ? (
        <div
          className="mx-4 rounded-[18px] border border-white/[0.07] bg-surface overflow-hidden divide-y divide-white/[0.05]"
          aria-live="polite"
        >
          {filtered.map((station) => (
            <StationCard key={station.id} station={station} />
          ))}
        </div>
      ) : (
        <div
          className="flex flex-col items-center justify-center py-16 text-center"
          aria-live="polite"
        >
          <p className="text-[14px] font-medium text-text-secondary">
            {t("search_no_results")}
          </p>
          <p className="text-[12px] text-text-tertiary mt-1">
            {t("search_try_other")}
          </p>
        </div>
      )}

      {/* ── Contatore risultati ───────────────────────────── */}
      {(q || activeLineFilter) && filtered.length > 0 && (
        <p className="text-[12px] text-text-tertiary text-center pb-2" aria-live="polite">
          {filtered.length}{" "}
          {filtered.length === 1
            ? t("search_count_singular")
            : t("search_count_plural")}
        </p>
      )}
    </div>
  );
}
