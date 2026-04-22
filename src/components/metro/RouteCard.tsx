"use client";

import type { Route, Station } from "@/types/metro";
import { getLineBg, getLineTextColor } from "@/lib/lineUtils";
import { useI18n } from "@/components/i18n/I18nProvider";
import StationRow from "./StationRow";

interface RouteCardProps {
  route: Route;
  stations: Station[];
  lineId: string;
  showTitle?: boolean;
}

export default function RouteCard({
  route,
  stations,
  lineId,
  showTitle = false,
}: RouteCardProps) {
  const { t } = useI18n();
  const lineBg        = getLineBg(lineId);
  const lineTextColor = getLineTextColor(lineId);
  const stopsLabel    = route.stationCount === 1 ? t("station_stop_singular") : t("station_stop_plural");

  return (
    <div
      className="rounded-[18px] overflow-hidden border border-white/[0.07]"
      aria-label={t("lines_route_singular")}
    >
      {/* ── Header colorato ── */}
      <div
        className="px-[18px] py-3.5 flex items-start justify-between gap-3"
        style={{ backgroundColor: lineBg }}
      >
        {/* Terminali */}
        <div className="flex flex-col" style={{ color: lineTextColor }}>
          {showTitle && (
            <span className="text-[10px] font-bold uppercase tracking-[1px] mb-1" style={{ opacity: 0.7 }}>
              {t("lines_route_singular")}
            </span>
          )}
          <span className="text-[14px] font-semibold leading-snug">{route.terminus[0]}</span>
          <span className="text-[11px] my-0.5" style={{ opacity: 0.6 }}>↔</span>
          <span className="text-[14px] font-semibold leading-snug">{route.terminus[1]}</span>
        </div>

        {/* Pill fermate */}
        <span
          className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full leading-none mt-0.5"
          style={{
            backgroundColor: "rgba(255,255,255,0.18)",
            color: lineTextColor,
          }}
          aria-label={`${route.stationCount} ${stopsLabel}`}
        >
          {route.stationCount} {stopsLabel}
        </span>
      </div>

      {/* ── Lista fermate (timeline) ── */}
      <div className="bg-surface px-3 py-1">
        <ul aria-label={t("route_stops_sequence")}>
          {stations.map((station, index) => (
            <StationRow
              key={station.id}
              station={station}
              lineId={lineId}
              isFirst={index === 0}
              isLast={index === stations.length - 1}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
