import { notFound } from "next/navigation";
import stationsData from "@/data/stations.json";
import linesData from "@/data/lines.json";
import type { Station, Line } from "@/types/metro";
import type { LineId } from "@/components/ui/LineBadge";
import { getLineHeroGradient, getPrimaryLineId } from "@/lib/lineUtils";
import StationDetailContent from "@/components/metro/StationDetailContent";
import type { LineContextData, SegmentData } from "@/components/metro/StationDetailContent";

const allStations = stationsData as Station[];
const allLines    = linesData    as Line[];

const stationMap = new Map<string, Station>(allStations.map((s) => [s.id, s]));
const lineMap    = new Map<string, Line>(allLines.map((l) => [l.id, l]));

const VALID_LINE_IDS: LineId[] = ["m1", "m2", "m3", "m4", "m5"];

// ── Data resolution ───────────────────────────────────────────────────────────

function buildLineContexts(station: Station): LineContextData[] {
  return station.lines.map((lineId) => {
    const line = lineMap.get(lineId)!;
    const seen = new Set<string>();
    const segments: SegmentData[] = [];

    for (const route of line.routes) {
      const idx = route.stationIds.indexOf(station.id);
      if (idx === -1) continue;

      const prevId = idx > 0 ? route.stationIds[idx - 1] : null;
      const nextId = idx < route.stationIds.length - 1 ? route.stationIds[idx + 1] : null;

      const fp = `${prevId ?? "∅"}|${nextId ?? "∅"}`;
      if (seen.has(fp)) continue;
      seen.add(fp);

      segments.push({
        routeTerminus: route.terminus,
        posIdx:   idx + 1,
        posTotal: route.stationCount,
        prev: prevId ? (stationMap.get(prevId) ?? null) : null,
        next: nextId ? (stationMap.get(nextId) ?? null) : null,
      });
    }

    return { lineId: line.id, lineName: line.name, segments };
  });
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function StationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id }     = await params;
  const station    = stationMap.get(id);
  if (!station) notFound();

  const lineContexts  = buildLineContexts(station);
  const validLineIds  = station.lines.filter((l): l is LineId => VALID_LINE_IDS.includes(l as LineId));
  const primaryLineId = getPrimaryLineId(station.lines);
  const heroGradient  = getLineHeroGradient(primaryLineId);
  const totalRoutes   = lineContexts.reduce((sum, { segments }) => sum + segments.length, 0);

  return (
    <StationDetailContent
      station={station}
      lineContexts={lineContexts}
      validLineIds={validLineIds}
      heroGradient={heroGradient}
      totalRoutes={totalRoutes}
    />
  );
}
