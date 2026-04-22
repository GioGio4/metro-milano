"use client";

import Link from "next/link";
import type { Route, Station } from "@/types/metro";
import RouteCard from "@/components/metro/RouteCard";
import { getLineBg, getLineTextColor } from "@/lib/lineUtils";
import { useI18n } from "@/components/i18n/I18nProvider";

export interface LineDetailContentProps {
  lineId:      string;
  lineName:    string;
  multiRoute:  boolean;
  routes:      Route[];
  stationsByRoute: Station[][];
}

export default function LineDetailContent({
  lineId,
  lineName,
  multiRoute,
  routes,
  stationsByRoute,
}: LineDetailContentProps) {
  // lineBg / lineTextColor computed client-side to avoid passing them as props
  const { t } = useI18n();
  const lineBg        = getLineBg(lineId);
  const lineTextColor = getLineTextColor(lineId);

  const stopsLabel = (n: number) => `${n} ${n === 1 ? t("station_stop_singular") : t("station_stop_plural")}`;

  const totalStops = multiRoute
    ? (() => {
        const counts = routes.map(r => r.stationCount);
        const mn = Math.min(...counts);
        const mx = Math.max(...counts);
        return mn === mx ? stopsLabel(mn) : `${mn}–${mx} ${t("station_stop_plural")}`;
      })()
    : stopsLabel(routes[0].stationCount);

  const routeCount = multiRoute
    ? (routes.length === 1 ? t("lines_route_singular") : t("lines_route_plural").replace("{n}", String(routes.length)))
    : null;

  return (
    <div className="flex flex-col px-4 pt-12 pb-6 max-w-lg mx-auto w-full">

      {/* ── Back link ─────────────────────────────────────── */}
      <Link
        href="/linee"
        className="inline-flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-secondary transition-colors mb-5 self-start"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        {t("lines_title")}
      </Link>

      {/* ── Header linea ──────────────────────────────────── */}
      <header className="flex items-center gap-4 mb-6">
        {/* Badge grande */}
        <span
          className="text-[28px] font-bold w-[56px] h-[56px] rounded-[14px] flex items-center justify-center shrink-0 leading-none"
          style={{ backgroundColor: lineBg, color: lineTextColor }}
        >
          {lineName}
        </span>

        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-text-primary leading-tight">
            {t("line_metro_prefix")} {lineName}
          </h1>
          <p className="text-[13px] text-text-secondary mt-0.5">
            {routeCount ? `${routeCount} · ${totalStops}` : totalStops}
          </p>
        </div>
      </header>

      {/* ── Percorsi ──────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        {routes.map((route, i) => (
          <RouteCard
            key={route.id}
            route={route}
            stations={stationsByRoute[i]}
            lineId={lineId}
            showTitle={multiRoute}
          />
        ))}
      </div>
    </div>
  );
}
