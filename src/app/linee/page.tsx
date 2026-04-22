"use client";

import Link from "next/link";
import lines from "@/data/lines.json";
import type { Line } from "@/types/metro";
import { useI18n } from "@/components/i18n/I18nProvider";
import { getLineBg, getLineTextColor } from "@/lib/lineUtils";

const allLines = lines as Line[];

export default function LineePage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col px-4 pt-12 pb-6 max-w-lg mx-auto w-full">

      {/* ── Header pagina ──────────────────────────────────── */}
      <header className="mb-5">
        <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
          {t("lines_title")}
        </h1>
        <p className="mt-1 text-[14px] text-text-secondary">
          {t("lines_subtitle")}
        </p>
      </header>

      {/* ── Lista linee ────────────────────────────────────── */}
      <ul className="flex flex-col gap-3 pb-4">
        {allLines.map((line) => {
          const lineBg        = getLineBg(line.id);
          const lineTextColor = getLineTextColor(line.id);

          return (
            <li key={line.id}>
              <Link
                href={`/linee/${line.id}`}
                className="block active:scale-[0.98] transition-transform duration-100"
              >
                {/*
                  Outer card: overflow-hidden + border fa da clip per header/body.
                  Nessun background sull'outer — header e body lo definiscono loro.
                */}
                <div className="rounded-[18px] overflow-hidden border border-white/[0.07]">

                  {/* ── Header colorato ── */}
                  <div
                    className="px-[18px] py-3.5 flex items-center justify-between"
                    style={{ backgroundColor: lineBg }}
                  >
                    <div className="flex items-center gap-3">
                      {/* Nome linea */}
                      <span
                        className="text-[32px] font-bold tracking-tight leading-none"
                        style={{ color: lineTextColor }}
                      >
                        {line.name}
                      </span>
                      {/* Conteggio percorsi */}
                      <span
                        className="text-[12px] font-medium"
                        style={{ color: lineTextColor, opacity: 0.75 }}
                      >
                        {line.routes.length > 1
                          ? t("lines_route_plural").replace("{n}", String(line.routes.length))
                          : t("lines_route_singular")}
                      </span>
                    </div>

                    {/* Chevron */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 shrink-0"
                      style={{ color: lineTextColor, opacity: 0.55 }}
                      aria-hidden="true"
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </div>

                  {/* ── Body: lista percorsi ── */}
                  <div className="bg-surface divide-y divide-white/[0.07]">
                    {line.routes.map((route) => (
                      <div
                        key={route.id}
                        className="flex items-center gap-3 px-[18px] py-3"
                      >
                        {/* Terminali A ↔ B */}
                        <div className="flex flex-col flex-1 min-w-0 gap-[3px]">
                          <span className="text-[13px] font-medium text-text-primary truncate">
                            {route.terminus[0]}
                          </span>
                          <span
                            className="text-[10px] text-text-tertiary leading-none"
                            aria-hidden="true"
                          >
                            ↔
                          </span>
                          <span className="text-[13px] font-medium text-text-primary truncate">
                            {route.terminus[1]}
                          </span>
                        </div>

                        {/* Pill: numero fermate */}
                        <span className="shrink-0 text-[11px] font-medium text-text-secondary bg-surface-el rounded-full px-2.5 py-1 leading-none">
                          {route.stationCount}&nbsp;{t("lines_stops_label")}
                        </span>
                      </div>
                    ))}
                  </div>

                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
