"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/types";

const quizModes: {
  href: string;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  icon: React.ReactNode;
}[] = [
  {
    href: "/impara/linee",
    titleKey: "learn_mode_lines_title",
    descriptionKey: "learn_mode_lines_desc",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        className="w-5 h-5" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/impara/quante-linee",
    titleKey: "learn_mode_count_title",
    descriptionKey: "learn_mode_count_desc",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        className="w-5 h-5" aria-hidden="true">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    ),
  },
];

export default function ImparaPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col px-4 pt-12 pb-8 max-w-lg mx-auto w-full">

      {/* ── Header ──────────────────────────────────────── */}
      <header className="mb-6">
        <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
          {t("learn_title")}
        </h1>
        <p className="mt-1 text-[14px] text-text-secondary">
          {t("learn_subtitle")}
        </p>
      </header>

      {/* ── Quiz mode cards ─────────────────────────────── */}
      <div className="flex flex-col gap-3">
        {quizModes.map((mode) => (
          <Link
            key={mode.href}
            href={mode.href}
            className="flex items-center gap-4 rounded-[18px] border border-white/[0.07]
                       bg-surface px-4 py-4 hover:bg-surface-hi active:scale-[0.98]
                       transition-all duration-100"
          >
            {/* Icon box */}
            <div className="w-10 h-10 rounded-[10px] bg-surface-el flex items-center justify-center shrink-0 text-text-secondary">
              {mode.icon}
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-bold tracking-tight text-text-primary leading-tight">
                {t(mode.titleKey)}
              </p>
              <p className="mt-0.5 text-[13px] text-text-secondary leading-snug">
                {t(mode.descriptionKey)}
              </p>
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
              className="w-3.5 h-3.5 text-text-tertiary shrink-0"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
