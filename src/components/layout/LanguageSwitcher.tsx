"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

/**
 * LanguageSwitcher
 * Fixed overlay top-right. Versione alleggerita:
 * - sfondo semitrasparente con blur
 * - bordo quasi invisibile
 * - active state come highlight sottile, non blocco pieno
 */
export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <>
      <span className="sr-only">{t("lang_label")}</span>
      <button
        type="button"
        onClick={() => setLocale("it")}
        aria-pressed={locale === "it"}
        aria-label="Italiano"
        className={`min-h-7 min-w-7 rounded-lg px-2 text-[11px] font-semibold transition-all duration-150 ${
          locale === "it"
            ? "bg-white/[0.12] text-text-primary"
            : "text-text-tertiary hover:text-text-secondary"
        }`}
      >
        {t("lang_it")}
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        aria-label="English"
        className={`min-h-7 min-w-7 rounded-lg px-2 text-[11px] font-semibold transition-all duration-150 ${
          locale === "en"
            ? "bg-white/[0.12] text-text-primary"
            : "text-text-tertiary hover:text-text-secondary"
        }`}
      >
        {t("lang_en")}
      </button>
    </>
  );
}
