"use client";

import stationsData from "@/data/stations.json";
import type { Station } from "@/types/metro";
import StationSearch from "@/components/metro/StationSearch";
import { useI18n } from "@/components/i18n/I18nProvider";

const allStations = stationsData as Station[];

export default function CercaPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col pt-12 pb-6 max-w-lg mx-auto w-full">

      {/* ── Header pagina ──────────────────────────────────── */}
      <header className="mb-5 px-4">
        <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
          {t("search_title")}
        </h1>
        <p className="mt-1 text-[14px] text-text-secondary">
          {t("search_subtitle")}
        </p>
      </header>

      <StationSearch stations={allStations} />
    </div>
  );
}
