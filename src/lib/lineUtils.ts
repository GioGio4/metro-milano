/**
 * lineUtils.ts
 * Helper costanti e funzioni per i colori delle linee ATM Milano.
 * Source of truth: handoff Precision Underground redesign.
 */

export const LINE_COLORS: Record<string, string> = {
  m1: '#E2001A',
  m2: '#008836',
  m3: '#F5C300',
  m4: '#1566B2',
  m5: '#8B46B8',
};

export const LINE_LABELS: Record<string, string> = {
  m1: 'M1',
  m2: 'M2',
  m3: 'M3',
  m4: 'M4',
  m5: 'M5',
};

/** M3 (giallo) usa testo scuro; tutte le altre usano bianco. */
export function getLineTextColor(lineId: string): string {
  return lineId === 'm3' ? '#0C0E1A' : '#ffffff';
}

/** Restituisce il colore brand della linea. Fallback: grigio neutro. */
export function getLineBg(lineId: string): string {
  return LINE_COLORS[lineId] ?? '#555A75';
}

/** Gradienti hero — stop scuri espliciti per compatibilità browser. */
const HERO_GRADIENTS: Record<string, string> = {
  m1: "linear-gradient(135deg, #C8001A 0%, #8A0010 100%)",
  m2: "linear-gradient(135deg, #007030 0%, #004D20 100%)",
  m3: "linear-gradient(135deg, #C08A00 0%, #8A6000 100%)",
  m4: "linear-gradient(135deg, #1255A0 0%, #0C3D78 100%)",
  m5: "linear-gradient(135deg, #7038A0 0%, #502878 100%)",
};

/** Genera il gradiente hero card per una linea. Usato su Home e Dettaglio Fermata. */
export function getLineHeroGradient(lineId: string): string {
  return HERO_GRADIENTS[lineId] ?? `linear-gradient(135deg, ${getLineBg(lineId)} 0%, #111827 100%)`;
}

/** Linea prioritaria per il gradient hero (ordine ATM M1→M5). */
export function getPrimaryLineId(lineIds: string[]): string {
  const priority = ["m1", "m2", "m3", "m4", "m5"];
  return priority.find((l) => lineIds.includes(l)) ?? lineIds[0];
}
