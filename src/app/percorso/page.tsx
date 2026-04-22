"use client";

import RoutePlanner from "@/components/metro/RoutePlanner";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function PercorsoPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col px-4 pt-12 pb-8 max-w-lg mx-auto w-full">
      <header className="mb-6">
        <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
          {t("route_title")}
        </h1>
        <p className="mt-1 text-[14px] text-text-secondary">
          {t("route_subtitle")}
        </p>
      </header>

      <RoutePlanner />
    </div>
  );
}
