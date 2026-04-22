import type { Line } from "@/types/metro";

export interface EdgeInfo {
  to: string;
  lines: string[];
}

export interface MetroGraph {
  adjacency: Map<string, Map<string, Set<string>>>;
}

export function buildMetroGraph(lines: Line[]): MetroGraph {
  const adjacency = new Map<string, Map<string, Set<string>>>();

  function addEdge(from: string, to: string, lineId: string) {
    if (!adjacency.has(from)) adjacency.set(from, new Map());
    const neighbors = adjacency.get(from)!;
    if (!neighbors.has(to)) neighbors.set(to, new Set());
    neighbors.get(to)!.add(lineId);
  }

  for (const line of lines) {
    for (const route of line.routes) {
      for (let i = 0; i < route.stationIds.length - 1; i += 1) {
        const from = route.stationIds[i];
        const to = route.stationIds[i + 1];
        addEdge(from, to, line.id);
        addEdge(to, from, line.id);
      }
    }
  }

  return { adjacency };
}

export function getEdgeLines(graph: MetroGraph, from: string, to: string): string[] {
  return [...(graph.adjacency.get(from)?.get(to) ?? [])];
}
