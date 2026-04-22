"use client";

import { useEffect, useRef, useState } from "react";
import type { Station } from "@/types/metro";

interface StationPickerProps {
  label: string;
  selectedId: string;
  onSelect: (id: string) => void;
  stations: Station[];
  placeholder?: string;
}

const MAX_RESULTS = 7;

export default function StationPicker({
  label,
  selectedId,
  onSelect,
  stations,
  placeholder = "Cerca fermata…",
}: StationPickerProps) {
  const [query,  setQuery ] = useState("");
  const [open,   setOpen  ] = useState(false);
  const containerRef        = useRef<HTMLDivElement>(null);
  const inputRef            = useRef<HTMLInputElement>(null);

  const selectedStation = stations.find((s) => s.id === selectedId) ?? null;

  const filtered = query.trim()
    ? stations
        .filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()))
        .slice(0, MAX_RESULTS)
    : [];

  // Close dropdown on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function handleSelect(station: Station) {
    onSelect(station.id);
    setQuery("");
    setOpen(false);
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onSelect("");
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  }

  const hasSelection = !!selectedStation;
  const showDropdown = open && filtered.length > 0;

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5">
      {/* Label */}
      <span className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest">
        {label}
      </span>

      {/* Input wrapper */}
      <div className="relative">
        <div
          className={`flex items-center gap-2.5 min-h-[46px] px-3.5
                      bg-surface-el rounded-[12px] border transition-colors
                      ${open ? "border-white/[0.2]" : hasSelection ? "border-white/[0.15]" : "border-white/[0.07]"}`}
        >
          {/* Search icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
            className="w-4 h-4 text-text-tertiary shrink-0" aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          {/* Input */}
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            placeholder={selectedStation ? selectedStation.name : placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-[14px] text-text-primary
                       placeholder:text-text-tertiary outline-none min-w-0"
          />

          {/* Clear button (when station is selected) */}
          {hasSelection && (
            <button
              type="button"
              onClick={handleClear}
              className="w-7 h-7 flex items-center justify-center
                         text-text-tertiary hover:text-text-secondary transition-colors shrink-0"
              aria-label="Rimuovi fermata"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-3.5 h-3.5" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Dropdown */}
        {showDropdown && (
          <div
            className="absolute top-full left-0 right-0 mt-1.5 z-30
                       bg-surface-el border border-white/[0.1] rounded-[14px]
                       overflow-hidden shadow-card"
          >
            {filtered.map((station) => (
              <button
                key={station.id}
                type="button"
                onPointerDown={(e) => { e.preventDefault(); handleSelect(station); }}
                className="w-full text-left px-3.5 py-2.5 text-[13px] text-text-secondary
                           hover:bg-surface-hi hover:text-text-primary transition-colors
                           border-b border-white/[0.05] last:border-0"
              >
                <span className={station.isInterchange ? "font-semibold text-text-primary" : ""}>
                  {station.name}
                </span>
                {station.isInterchange && (
                  <span className="ml-2 text-[10px] text-text-tertiary">↔ interscambio</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
