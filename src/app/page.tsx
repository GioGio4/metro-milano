"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/types";

/* ── Design token: strip colori 5 linee ────────────────────── */
const LINE_STRIPS = [
  { id: "m1", color: "#E2001A" },
  { id: "m2", color: "#008836" },
  { id: "m3", color: "#F5C300" },
  { id: "m4", color: "#1566B2" },
  { id: "m5", color: "#8B46B8" },
];

/* ── Gradienti hero card — Precision Underground redesign ───── */
const HOME_GRADIENTS: Record<string, string> = {
  "/mappa":    "linear-gradient(135deg, #B8001A 0%, #8A0012 100%)",
  "/linee":    "linear-gradient(135deg, #007030 0%, #004D20 100%)",
  "/cerca":    "linear-gradient(135deg, #1255A0 0%, #0C3D78 100%)",
  "/impara":   "linear-gradient(135deg, #7038A0 0%, #502878 100%)",
  "/percorso": "linear-gradient(135deg, #C07A00 0%, #8A5500 100%)",
};

/* ── Icone decorative per ogni card (opacity 0.18, top-right) ─ */
const CARD_ICONS: Record<string, ReactNode> = {
  "/mappa": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
         strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  ),
  "/linee": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
         strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M6 8v3a2 2 0 0 0 2 2h8a2 2 0 0 1 2 2v2" />
      <circle cx="6" cy="18" r="2" />
      <path d="M6 8v8" />
    </svg>
  ),
  "/cerca": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
         strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  "/impara": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
         strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  "/percorso": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
         strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="5" r="2" />
      <path d="M6 17V9a6 6 0 0 1 6-6h2" />
      <path d="m16 3 2 2-2 2" />
      <path d="M18 7v8a6 6 0 0 1-6 6H8" />
      <path d="m8 19-2 2-2-2" />
    </svg>
  ),
};

/* ── Dati sezioni ───────────────────────────────────────────── */
const sections: {
  href: string;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
}[] = [
  { href: "/mappa",    titleKey: "home_map_title",      descriptionKey: "home_map_desc"      },
  { href: "/linee",    titleKey: "home_lines_title",    descriptionKey: "home_lines_desc"    },
  { href: "/cerca",    titleKey: "home_stations_title", descriptionKey: "home_stations_desc" },
  { href: "/impara",   titleKey: "home_learn_title",    descriptionKey: "home_learn_desc"    },
  { href: "/percorso", titleKey: "home_route_title",    descriptionKey: "home_route_desc"    },
];

/* ════════════════════════════════════════════════════════════ */

export default function HomePage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col min-h-full px-4 pt-12 pb-20 max-w-lg mx-auto w-full">

      {/* ── Header ────────────────────────────────────────── */}
      <header className="mb-6">
        <h1 className="text-[34px] font-bold tracking-tight text-text-primary leading-none">
          {t("home_title")}
        </h1>

        {/* Strip 5 colori linee */}
        <div className="flex gap-1.5 mt-2.5">
          {LINE_STRIPS.map((line) => (
            <div
              key={line.id}
              className="h-1 w-7 rounded-full"
              style={{ backgroundColor: line.color }}
            />
          ))}
        </div>

        <p className="text-[14px] text-text-secondary mt-2.5 leading-snug">
          {t("home_subtitle")}
        </p>
      </header>

      {/* ── Grid card ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        {sections.map((section, index) => {
          const isFullWidth = index === sections.length - 1;

          /* ── Card orizzontale (Percorso) ── */
          if (isFullWidth) {
            return (
              <Link
                key={section.href}
                href={section.href}
                className="col-span-2 relative flex items-center gap-4 overflow-hidden
                           rounded-[20px] px-5 py-5 min-h-[110px]
                           transition-transform duration-150 active:scale-[0.97]"
                style={{ background: HOME_GRADIENTS[section.href] }}
              >
                {/* Testo + line strips */}
                <div className="flex-1 flex flex-col">
                  {/* Mini strip 5 linee */}
                  <div className="flex gap-1.5 mb-3">
                    {LINE_STRIPS.map((l) => (
                      <div
                        key={l.id}
                        className="h-[3px] w-6 rounded-full"
                        style={{ backgroundColor: l.color, opacity: 0.75 }}
                      />
                    ))}
                  </div>
                  <span className="text-[22px] font-bold text-white tracking-tight leading-tight">
                    {t(section.titleKey)}
                  </span>
                  <span
                    className="text-[12px] leading-snug mt-1 line-clamp-2"
                    style={{ color: "rgba(255,255,255,0.70)" }}
                  >
                    {t(section.descriptionKey)}
                  </span>
                </div>

                {/* Icona grande a destra */}
                <div
                  className="w-[72px] h-[72px] text-white shrink-0"
                  style={{ opacity: 0.22 }}
                  aria-hidden="true"
                >
                  {CARD_ICONS[section.href]}
                </div>
              </Link>
            );
          }

          /* ── Card standard ── */
          return (
            <Link
              key={section.href}
              href={section.href}
              className="relative flex flex-col justify-end overflow-hidden rounded-[20px] p-5
                         min-h-[140px] transition-transform duration-150 active:scale-[0.97]"
              style={{ background: HOME_GRADIENTS[section.href] }}
            >
              {/* Icona decorativa background */}
              <div
                className="pointer-events-none absolute top-3.5 right-3.5 w-14 h-14 text-white"
                style={{ opacity: 0.18 }}
                aria-hidden="true"
              >
                {CARD_ICONS[section.href]}
              </div>

              {/* Testo */}
              <span className="block text-[22px] font-bold text-white tracking-tight leading-tight">
                {t(section.titleKey)}
              </span>
              <span
                className="block text-[12px] leading-snug mt-1 line-clamp-2"
                style={{ color: "rgba(255,255,255,0.72)" }}
              >
                {t(section.descriptionKey)}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
