"use client";

import {
  useEffect, useMemo, useRef, useState,
  type KeyboardEvent, type Dispatch, type SetStateAction, type MutableRefObject,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";
import linesData    from "@/data/lines.json";
import stationsData from "@/data/stations.json";
import { stationLayouts, VIEW_H, VIEW_W } from "@/data/mapLayout";
import type { Line, Station } from "@/types/metro";
import { LineBadge } from "@/components/ui/LineBadge";
import type { LineId } from "@/components/ui/LineBadge";
import { getLineBg, getLineTextColor } from "@/lib/lineUtils";

// ── Constants ──────────────────────────────────────────────────────────────
const MIN_SCALE      = 0.3;
const MAX_SCALE      = 5;
const DRAG_THRESHOLD = 6; // px — below this, touch is a tap
const VALID_LINE_IDS: LineId[] = ["m1", "m2", "m3", "m4", "m5"];

// ── Types ──────────────────────────────────────────────────────────────────
type TextAnchor = "start" | "middle" | "end";
interface Transform { x: number; y: number; scale: number }

// ── Module-level data ──────────────────────────────────────────────────────
const allLines    = linesData    as Line[];
const allStations = stationsData as Station[];
const lineMap     = new Map<string, Line>(allLines.map((l) => [l.id, l]));
const stationMap  = new Map<string, Station>(allStations.map((s) => [s.id, s]));

const terminusStationIds = new Set(
  allLines.flatMap((l) =>
    l.routes.flatMap((r) => [r.stationIds[0], r.stationIds[r.stationIds.length - 1]])
  )
);
const keyStationIds = new Set([
  "cairoli", "montenapoleone", "dateo", "lambrate-fs",
  "porta-genova-fs", "lotto", "romolo", "sesto-1-maggio-fs",
]);

// ── Pure helpers ───────────────────────────────────────────────────────────
function clampScale(s: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

function primaryLineBg(station: Station): string {
  return getLineBg(station.lines[0]);
}

function labelOffset(side: string): { dx: number; dy: number; anchor: TextAnchor } {
  switch (side) {
    case "left":   return { dx: -7, dy:  3, anchor: "end"    };
    case "top":    return { dx:  0, dy: -8, anchor: "middle" };
    case "bottom": return { dx:  0, dy: 12, anchor: "middle" };
    default:       return { dx:  7, dy:  3, anchor: "start"  };
  }
}

function computeFitScale(el: HTMLElement): number {
  const { width, height } = el.getBoundingClientRect();
  if (!width || !height) return 1;
  return Math.min(width / VIEW_W, height / VIEW_H) * 0.92;
}

// ── Touch / Wheel native listeners ────────────────────────────────────────
// Defined outside component so it has no stale-closure issues.
// Uses functional setTransform(prev=>) so it never needs current transform.
function addMapListeners(
  el: HTMLElement,
  setTransform: Dispatch<SetStateAction<Transform>>,
  wasDragging: MutableRefObject<boolean>,
): () => void {
  let touchDragging  = false;
  let lastTX = 0, lastTY = 0;
  let touchTravelDist = 0;
  let lastPinchDist: number | null = null;

  function pinchDist(t: TouchList): number {
    const dx = t[0].clientX - t[1].clientX;
    const dy = t[0].clientY - t[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function onTouchStart(e: TouchEvent) {
    if (e.touches.length === 1) {
      touchDragging    = true;
      touchTravelDist  = 0;
      wasDragging.current = false;
      lastTX = e.touches[0].clientX;
      lastTY = e.touches[0].clientY;
      lastPinchDist = null;
    } else if (e.touches.length === 2) {
      touchDragging = false;
      lastPinchDist = pinchDist(e.touches);
    }
  }

  function onTouchMove(e: TouchEvent) {
    e.preventDefault(); // works because passive: false
    if (e.touches.length === 1 && touchDragging) {
      const dx = e.touches[0].clientX - lastTX;
      const dy = e.touches[0].clientY - lastTY;
      touchTravelDist += Math.abs(dx) + Math.abs(dy);
      if (touchTravelDist > DRAG_THRESHOLD) wasDragging.current = true;
      lastTX = e.touches[0].clientX;
      lastTY = e.touches[0].clientY;
      setTransform((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    } else if (e.touches.length === 2 && lastPinchDist !== null) {
      const newDist = pinchDist(e.touches);
      const ratio   = newDist / lastPinchDist;
      lastPinchDist = newDist;
      wasDragging.current = true;
      setTransform((prev) => ({ ...prev, scale: clampScale(prev.scale * ratio) }));
    }
  }

  function onTouchEnd() {
    touchDragging = false;
    lastPinchDist = null;
    // Let the click handler fire first, then reset drag flag
    setTimeout(() => { wasDragging.current = false; }, 80);
  }

  function onWheel(e: WheelEvent) {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    setTransform((prev) => ({ ...prev, scale: clampScale(prev.scale * factor) }));
  }

  el.addEventListener("touchstart", onTouchStart, { passive: true });
  el.addEventListener("touchmove",  onTouchMove,  { passive: false });
  el.addEventListener("touchend",   onTouchEnd);
  el.addEventListener("wheel",      onWheel,      { passive: false });

  return () => {
    el.removeEventListener("touchstart", onTouchStart);
    el.removeEventListener("touchmove",  onTouchMove);
    el.removeEventListener("touchend",   onTouchEnd);
    el.removeEventListener("wheel",      onWheel);
  };
}

// ── Component ──────────────────────────────────────────────────────────────
export default function MetroMap() {
  const router = useRouter();
  const { t }  = useI18n();

  // Map UI state
  const [activeLineId,      setActiveLineId     ] = useState("all");
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [isExpanded,        setIsExpanded       ] = useState(false);

  // Pan/zoom state
  const [transform,       setTransform      ] = useState<Transform>({ x: 0, y: 0, scale: 1 });
  const [mouseDragging,   setMouseDragging  ] = useState(false);

  // Refs
  const inlineContainerRef   = useRef<HTMLDivElement>(null);
  const expandedContainerRef = useRef<HTMLDivElement>(null);
  const lastMousePos         = useRef({ x: 0, y: 0 });
  const mouseTravelDist      = useRef(0);
  const wasDragging          = useRef(false);

  const selectedLine    = activeLineId === "all" ? null : lineMap.get(activeLineId) ?? null;
  const selectedStation = selectedStationId ? stationMap.get(selectedStationId) ?? null : null;

  const visibleStations = useMemo(
    () => allStations.filter((s) => activeLineId === "all" || s.lines.includes(activeLineId)),
    [activeLineId]
  );

  // ── Effects ─────────────────────────────────────────────────────────────

  // Inline map: initial fit + listeners
  useEffect(() => {
    const el = inlineContainerRef.current;
    if (!el) return;
    setTransform({ x: 0, y: 0, scale: computeFitScale(el) });
    return addMapListeners(el, setTransform, wasDragging);
  }, []);

  // Expanded modal: fit + listeners when it opens
  useEffect(() => {
    if (!isExpanded) return;
    const el = expandedContainerRef.current;
    if (!el) return;
    setTransform({ x: 0, y: 0, scale: computeFitScale(el) });
    return addMapListeners(el, setTransform, wasDragging);
  }, [isExpanded]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  function shouldShowLabel(station: Station): boolean {
    if (activeLineId !== "all") return true;
    return station.isInterchange || terminusStationIds.has(station.id) || keyStationIds.has(station.id);
  }

  function handleStationTap(station: Station) {
    if (wasDragging.current) return;
    if (activeLineId === "all" && !station.isInterchange) {
      if (selectedStationId === station.id) {
        router.push(`/fermate/${station.id}`);
        return;
      }
      setSelectedStationId(station.id);
      return;
    }
    if (activeLineId !== "all") {
      setSelectedStationId(station.id);
      return;
    }
    setSelectedStationId(station.id);
    router.push(`/fermate/${station.id}`);
  }

  function handleStationKeyDown(e: KeyboardEvent<SVGGElement>, station: Station) {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    handleStationTap(station);
  }

  // Mouse drag (desktop)
  function handleMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    setMouseDragging(true);
    mouseTravelDist.current  = 0;
    wasDragging.current      = false;
    lastMousePos.current     = { x: e.clientX, y: e.clientY };
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!mouseDragging) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    mouseTravelDist.current += Math.abs(dx) + Math.abs(dy);
    if (mouseTravelDist.current > DRAG_THRESHOLD) wasDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    setTransform((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
  }

  function handleMouseUp() {
    setMouseDragging(false);
    setTimeout(() => { wasDragging.current = false; }, 80);
  }

  // Zoom buttons
  function zoomIn()  { setTransform((prev) => ({ ...prev, scale: clampScale(prev.scale * 1.35) })); }
  function zoomOut() { setTransform((prev) => ({ ...prev, scale: clampScale(prev.scale / 1.35) })); }
  function resetView(ref: React.RefObject<HTMLDivElement | null>) {
    const el = ref.current;
    if (!el) return;
    setTransform({ x: 0, y: 0, scale: computeFitScale(el) });
  }

  // ── SVG ───────────────────────────────────────────────────────────────────

  function renderSVG() {
    return (
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        width={VIEW_W}
        height={VIEW_H}
        style={{ display: "block" }}
        aria-label="Mappa Metropolitana di Milano"
      >
        {/* ── Route polylines ── */}
        {allLines.map((line) =>
          line.routes.map((route) => {
            const isActive = activeLineId === "all" || line.id === activeLineId;
            const points   = route.stationIds
              .map((id) => stationLayouts[id])
              .filter(Boolean)
              .map((pos) => `${pos.x},${pos.y}`)
              .join(" ");
            return (
              <polyline
                key={route.id}
                points={points}
                fill="none"
                stroke={getLineBg(line.id)}
                strokeWidth={isActive ? 5 : 3}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isActive ? 0.95 : 0.1}
              />
            );
          })
        )}

        {/* ── Station dots ── */}
        {visibleStations.map((station) => {
          const layout = stationLayouts[station.id];
          if (!layout) return null;

          const { x, y, labelSide } = layout;
          const { dx, dy, anchor }  = labelOffset(labelSide);
          const isInterchange = station.isInterchange;
          const isSelected    = selectedStationId === station.id;
          const radius        = isInterchange ? 5.5 : activeLineId === "all" ? 3.2 : 4.2;
          const hitRadius     = isInterchange ? 16  : activeLineId === "all" ? 11  : 13;
          const showLabel     = shouldShowLabel(station);
          const dotFill       = isInterchange ? "var(--color-text-primary)" : primaryLineBg(station);
          const dotStroke     = isInterchange ? "var(--color-surface)" : "rgba(255,255,255,0.25)";

          return (
            <g
              key={station.id}
              onClick={() => handleStationTap(station)}
              onKeyDown={(e) => handleStationKeyDown(e, station)}
              style={{ cursor: "pointer" }}
              aria-label={`Apri fermata ${station.name}`}
              role="button"
              tabIndex={0}
            >
              {/* Transparent hit area */}
              <circle cx={x} cy={y} r={hitRadius} fill="transparent" />

              {/* Selection ring */}
              {isSelected && (
                <circle
                  cx={x} cy={y}
                  r={isInterchange ? 10 : 8.5}
                  fill="none"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth={1.5}
                />
              )}

              {/* Main dot */}
              <circle
                cx={x} cy={y} r={radius}
                fill={dotFill}
                stroke={dotStroke}
                strokeWidth={isInterchange ? 1.8 : 1.4}
              />

              {/* Label */}
              {showLabel && (
                <text
                  x={x + dx} y={y + dy}
                  fontSize={isInterchange ? 8 : 7}
                  textAnchor={anchor}
                  fill={isInterchange ? "var(--color-text-primary)" : "var(--color-text-secondary)"}
                  fontFamily="system-ui, -apple-system, sans-serif"
                  fontWeight={isInterchange ? "700" : "500"}
                  style={{ userSelect: "none", pointerEvents: "none" }}
                >
                  {station.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // ── Pan/zoom container ────────────────────────────────────────────────────

  function renderMapContainer(
    ref: React.RefObject<HTMLDivElement | null>,
    className: string,
  ) {
    return (
      <div
        ref={ref}
        className={`relative overflow-hidden bg-bg select-none ${className}`}
        style={{
          cursor:      mouseDragging ? "grabbing" : "grab",
          touchAction: "none",
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Transformed SVG layer */}
        <div
          style={{
            transform:       `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "0 0",
            willChange:      "transform",
          }}
        >
          {renderSVG()}
        </div>

        {/* ── Zoom controls ── */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-1.5 z-10">
          {/* + */}
          <button
            type="button"
            onClick={zoomIn}
            className="w-9 h-9 rounded-[10px] bg-surface/85 backdrop-blur-sm border border-white/[0.1]
                       flex items-center justify-center text-[20px] font-light text-text-primary
                       hover:bg-surface-el active:scale-95 transition-all"
            aria-label="Zoom in"
          >
            +
          </button>
          {/* Reset */}
          <button
            type="button"
            onClick={() => resetView(ref)}
            className="w-9 h-9 rounded-[10px] bg-surface/85 backdrop-blur-sm border border-white/[0.1]
                       flex items-center justify-center text-text-tertiary
                       hover:bg-surface-el active:scale-95 transition-all"
            aria-label="Centra mappa"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              className="w-4 h-4" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            </svg>
          </button>
          {/* − */}
          <button
            type="button"
            onClick={zoomOut}
            className="w-9 h-9 rounded-[10px] bg-surface/85 backdrop-blur-sm border border-white/[0.1]
                       flex items-center justify-center text-[20px] font-light text-text-primary
                       hover:bg-surface-el active:scale-95 transition-all"
            aria-label="Zoom out"
          >
            −
          </button>
        </div>
      </div>
    );
  }

  // ── Station panel (Tutte mode) ────────────────────────────────────────────

  function renderStationPanel() {
    if (activeLineId !== "all" || !selectedStation) return null;
    const validLines = selectedStation.lines.filter(
      (l): l is LineId => VALID_LINE_IDS.includes(l as LineId)
    );
    return (
      <div className="px-4">
        <div className="rounded-[14px] border border-white/[0.07] bg-surface-el px-3.5 py-3">
          <p className="text-[14px] font-semibold text-text-primary">{selectedStation.name}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {validLines.map((lineId) => (
              <LineBadge key={lineId} line={lineId} size="sm" />
            ))}
          </div>
          <p className="mt-1.5 text-[12px] text-text-tertiary">{t("map_station_hint")}</p>
          <Link
            href={`/fermate/${selectedStation.id}`}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-[10px] bg-white
                       px-3 py-2 text-[12px] font-semibold text-bg
                       hover:opacity-90 active:opacity-80 transition-opacity"
            aria-label={`Apri dettaglio ${selectedStation.name}`}
          >
            {t("map_open_detail")}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
              className="w-3 h-3" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        </div>
      </div>
    );
  }

  // ── Line station list (single line mode) ──────────────────────────────────

  function renderLineList() {
    if (!selectedLine) return null;
    return (
      <div className="px-4 pb-2">
        <div className="rounded-[16px] border border-white/[0.07] bg-surface-el p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary">
            {t("map_line_stations")} {selectedLine.name}
          </p>
          <div className="mt-2.5 max-h-72 overflow-y-auto flex flex-col gap-3 scrollbar-none">
            {selectedLine.routes.map((route) => (
              <div key={route.id} className="rounded-[12px] border border-white/[0.05] bg-surface-hi p-2.5">
                <p className="text-[12px] font-semibold text-text-secondary">
                  {route.terminus[0]} ↔ {route.terminus[1]}
                </p>
                <ol className="mt-2 flex flex-col gap-1">
                  {route.stationIds.map((stationId, index) => {
                    const station   = stationMap.get(stationId);
                    if (!station) return null;
                    const isSelected = selectedStationId === stationId;
                    return (
                      <li key={`${route.id}-${stationId}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedStationId(stationId)}
                          aria-label={`Seleziona ${station.name}`}
                          aria-pressed={isSelected}
                          className={`w-full text-left rounded-[8px] px-2 py-1.5 text-[13px] transition-colors ${
                            isSelected ? "bg-white/[0.08]" : "hover:bg-white/[0.05]"
                          }`}
                        >
                          <span className="mr-2 text-[11px] text-text-tertiary">{index + 1}.</span>
                          <span className={station.isInterchange ? "font-semibold text-text-primary" : "text-text-secondary"}>
                            {station.name}
                          </span>
                          {station.isInterchange && (
                            <span className="ml-2 text-[10px] font-semibold text-text-tertiary">
                              {t("map_interchange")}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
          {selectedStation && (
            <div className="mt-3">
              <Link
                href={`/fermate/${selectedStation.id}`}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-white
                           px-3 py-2 text-[12px] font-semibold text-bg
                           hover:opacity-90 transition-opacity"
                aria-label={`Apri dettaglio ${selectedStation.name}`}
              >
                {t("map_open_detail")}: {selectedStation.name}
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Filter chips ──────────────────────────────────────────────────────────

  function renderFilterChips() {
    return (
      <div className="flex gap-2 overflow-x-auto scrollbar-none py-0.5">
        {/* Tutte */}
        <button
          type="button"
          onClick={() => { setActiveLineId("all"); setSelectedStationId(null); }}
          className="shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold border transition-all"
          style={{
            backgroundColor: activeLineId === "all" ? "rgba(255,255,255,0.12)" : "var(--color-surface-el)",
            color:           activeLineId === "all" ? "var(--color-text-primary)"   : "var(--color-text-secondary)",
            borderColor:     activeLineId === "all" ? "rgba(255,255,255,0.25)" : "transparent",
          }}
          aria-pressed={activeLineId === "all"}
        >
          {t("filter_all")}
        </button>
        {/* Line chips */}
        {allLines.map((line) => {
          const isActive = activeLineId === line.id;
          const bg  = getLineBg(line.id);
          const fg  = getLineTextColor(line.id);
          return (
            <button
              key={line.id}
              type="button"
              onClick={() => { setActiveLineId(line.id); setSelectedStationId(null); }}
              className="shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold border transition-all"
              style={{
                backgroundColor: isActive ? bg : `${bg}2E`,
                color:           isActive ? fg : bg,
                borderColor:     isActive ? "rgba(255,255,255,0.3)" : "transparent",
              }}
              aria-pressed={isActive}
              aria-label={`Filtro linea ${line.name}`}
            >
              {line.name}
            </button>
          );
        })}
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-3">

      {/* Filter chips + expand button */}
      <div className="flex items-center gap-2 px-4">
        <div className="flex-1 min-w-0">
          {renderFilterChips()}
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="shrink-0 w-9 h-9 rounded-[10px] border border-white/[0.07] bg-surface
                     flex items-center justify-center text-text-tertiary
                     hover:bg-surface-el active:scale-95 transition-all"
          aria-label="Espandi mappa"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
            className="w-4 h-4" aria-hidden="true">
            <path d="M8 3H5a2 2 0 0 0-2 2v3" />
            <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
            <path d="M3 16v3a2 2 0 0 0 2 2h3" />
            <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
          </svg>
        </button>
      </div>

      {/* Inline map */}
      {renderMapContainer(inlineContainerRef, "h-[300px] sm:h-[380px]")}

      {/* Panels */}
      {renderStationPanel()}
      {renderLineList()}

      {/* ── Expanded modal ── */}
      {isExpanded && (
        <div className="fixed inset-0 z-50 flex flex-col bg-bg">

          {/* Header */}
          <div className="flex items-center gap-2 border-b border-white/[0.07] bg-surface px-4 py-2.5 shrink-0">
            <div className="flex-1 min-w-0">
              {renderFilterChips()}
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="shrink-0 w-9 h-9 rounded-[10px] border border-white/[0.07] bg-surface-el
                         flex items-center justify-center text-text-tertiary
                         hover:bg-surface-hi active:scale-95 transition-all"
              aria-label="Chiudi mappa estesa"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                className="w-4 h-4" aria-hidden="true">
                <line x1="18" y1="6"  x2="6"  y2="18" />
                <line x1="6"  y1="6"  x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Expanded map — flex-1 so it fills remaining space */}
          {renderMapContainer(expandedContainerRef, "flex-1 min-h-0")}

          {/* Panels (scrollable, max 35% of viewport) */}
          {(selectedStation || selectedLine) && (
            <div className="shrink-0 max-h-[35vh] overflow-y-auto flex flex-col gap-3 py-3 scrollbar-none border-t border-white/[0.07]">
              {renderStationPanel()}
              {renderLineList()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
