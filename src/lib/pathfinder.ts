import type { Line, Station } from "@/types/metro";
import { buildMetroGraph, getEdgeLines } from "@/lib/metroGraph";

export interface PathSegment {
  lineId: string;
  stationIds: string[];
}

export interface DidacticPath {
  stationIds: string[];
  segments: PathSegment[];
  interchangeStationIds: string[];
}

function shortestStationPath(start: string, end: string, lines: Line[]): string[] | null {
  const graph = buildMetroGraph(lines);
  const queue: string[] = [start];
  const visited = new Set<string>([start]);
  const prev = new Map<string, string | null>([[start, null]]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === end) break;
    const neighbors = graph.adjacency.get(current);
    if (!neighbors) continue;

    for (const next of neighbors.keys()) {
      if (visited.has(next)) continue;
      visited.add(next);
      prev.set(next, current);
      queue.push(next);
    }
  }

  if (!prev.has(end)) return null;

  const path: string[] = [];
  let current: string | null = end;
  while (current) {
    path.push(current);
    current = prev.get(current) ?? null;
  }
  path.reverse();
  return path;
}

function chooseLinesForPath(path: string[], lines: Line[]): string[] {
  const graph = buildMetroGraph(lines);
  const hops = path.length - 1;
  if (hops <= 0) return [];

  const hopOptions: string[][] = [];
  for (let i = 0; i < hops; i += 1) {
    const options = getEdgeLines(graph, path[i], path[i + 1]);
    hopOptions.push(options.length > 0 ? options : ["unknown"]);
  }

  const dp: Record<string, { cost: number; prev: string | null }>[] = [];

  dp[0] = {};
  for (const lineId of hopOptions[0]) {
    dp[0][lineId] = { cost: 0, prev: null };
  }

  for (let i = 1; i < hopOptions.length; i += 1) {
    dp[i] = {};
    for (const lineId of hopOptions[i]) {
      let bestCost = Number.POSITIVE_INFINITY;
      let bestPrev: string | null = null;
      for (const prevLineId of Object.keys(dp[i - 1])) {
        const extra = prevLineId === lineId ? 0 : 1;
        const cost = dp[i - 1][prevLineId].cost + extra;
        if (cost < bestCost) {
          bestCost = cost;
          bestPrev = prevLineId;
        }
      }
      dp[i][lineId] = { cost: bestCost, prev: bestPrev };
    }
  }

  const last = dp[dp.length - 1];
  let chosenLast = Object.keys(last)[0];
  for (const candidate of Object.keys(last)) {
    if (last[candidate].cost < last[chosenLast].cost) {
      chosenLast = candidate;
    }
  }

  const chosen: string[] = new Array(hopOptions.length);
  chosen[chosen.length - 1] = chosenLast;
  for (let i = chosen.length - 1; i > 0; i -= 1) {
    chosen[i - 1] = dp[i][chosen[i]].prev ?? chosen[i];
  }

  return chosen;
}

function buildSegments(path: string[], hopLines: string[]): PathSegment[] {
  if (path.length <= 1 || hopLines.length === 0) return [];

  const segments: PathSegment[] = [];
  let currentLine = hopLines[0];
  let currentStations = [path[0], path[1]];

  for (let i = 1; i < hopLines.length; i += 1) {
    const line = hopLines[i];
    const stationId = path[i + 1];
    if (line === currentLine) {
      currentStations.push(stationId);
      continue;
    }
    segments.push({ lineId: currentLine, stationIds: currentStations });
    currentLine = line;
    currentStations = [path[i], stationId];
  }

  segments.push({ lineId: currentLine, stationIds: currentStations });
  return segments;
}

export function findDidacticPath(
  fromStationId: string,
  toStationId: string,
  lines: Line[],
  _stations: Station[]
): DidacticPath | null {
  const stationPath = shortestStationPath(fromStationId, toStationId, lines);
  if (!stationPath) return null;
  if (stationPath.length < 2) return null;

  const hopLines = chooseLinesForPath(stationPath, lines);
  const segments = buildSegments(stationPath, hopLines);
  const interchangeStationIds: string[] = [];
  for (let i = 1; i < segments.length; i += 1) {
    interchangeStationIds.push(segments[i].stationIds[0]);
  }

  return {
    stationIds: stationPath,
    segments,
    interchangeStationIds,
  };
}
