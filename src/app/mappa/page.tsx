"use client";

import MetroMap from "@/components/metro/MetroMap";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function MappaPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col pt-10 pb-8 w-full">
      <header className="mb-5 px-4 max-w-lg">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary">{t("map_title")}</h1>
        <p className="mt-1 text-sm text-text-secondary">{t("map_subtitle")}</p>
      </header>

      <MetroMap />
    </div>
  );
}
