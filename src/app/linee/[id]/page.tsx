import { notFound } from "next/navigation";
import linesData from "@/data/lines.json";
import stationsData from "@/data/stations.json";
import type { Line, Station } from "@/types/metro";
import LineDetailContent from "@/components/metro/LineDetailContent";
// eslint-disable-next-line @typescript-eslint/no-unused-vars

const allLines    = linesData as Line[];
const allStations = stationsData as Station[];

const stationMap = new Map<string, Station>(
  allStations.map((s) => [s.id, s])
);

export default async function LineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const line   = allLines.find((l) => l.id === id);

  if (!line) notFound();

  const stationsByRoute = line.routes.map((route) =>
    route.stationIds
      .map((sid) => stationMap.get(sid))
      .filter((s): s is Station => s !== undefined)
  );

  return (
    <LineDetailContent
      lineId={line.id}
      lineName={line.name}
      multiRoute={line.routes.length > 1}
      routes={line.routes}
      stationsByRoute={stationsByRoute}
    />
  );
}
