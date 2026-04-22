"use client";

import { useEffect, useMemo, useState } from "react";
import type { Line, Station } from "@/types/metro";
import { LineBadge } from "@/components/ui/LineBadge";
import type { LineId } from "@/components/ui/LineBadge";
import { getLineBg, getLineTextColor } from "@/lib/lineUtils";
import { useI18n } from "@/components/i18n/I18nProvider";

interface StationLineQuizProps {
  stations: Station[];
  lines: Line[];
}

const SESSION_QUESTIONS = 10;
const VALID_LINE_IDS: LineId[] = ["m1", "m2", "m3", "m4", "m5"];

function arraysEqualAsSets(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  for (const item of b) {
    if (!setA.has(item)) return false;
  }
  return true;
}

function randomIndex(length: number, previousIndex: number | null) {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  while (next === previousIndex) {
    next = Math.floor(Math.random() * length);
  }
  return next;
}

function pickNextIndex(length: number, usedIndexes: number[], currentIndex: number) {
  const used = new Set(usedIndexes);
  const available: number[] = [];
  for (let i = 0; i < length; i += 1) {
    if (!used.has(i)) available.push(i);
  }
  if (available.length === 0) return randomIndex(length, currentIndex);
  return available[Math.floor(Math.random() * available.length)];
}

export default function StationLineQuiz({ stations, lines }: StationLineQuizProps) {
  const { t } = useI18n();
  const [stationIndex,       setStationIndex      ] = useState(0);
  const [usedStationIndexes, setUsedStationIndexes] = useState<number[]>([0]);
  const [selectedLineIds,    setSelectedLineIds   ] = useState<string[]>([]);
  const [checked,            setChecked           ] = useState(false);
  const [totals, setTotals] = useState({ questions: 0, correct: 0, wrong: 0, streak: 0 });
  const [sessionEnded,       setSessionEnded      ] = useState(false);

  const currentStation = stations[stationIndex];
  const sortedSelected = useMemo(() => [...selectedLineIds].sort(), [selectedLineIds]);
  const sortedCorrect  = useMemo(() => [...currentStation.lines].sort(), [currentStation.lines]);
  const isCorrect  = arraysEqualAsSets(sortedSelected, sortedCorrect);
  const canGoNext  = checked && !sessionEnded;
  const progressLabel = `${Math.min(totals.questions + 1, SESSION_QUESTIONS)} / ${SESSION_QUESTIONS}`;

  useEffect(() => {
    const firstIndex = randomIndex(stations.length, null);
    setStationIndex(firstIndex);
    setUsedStationIndexes([firstIndex]);
  }, [stations.length]);

  function toggleLine(lineId: string) {
    if (checked || sessionEnded) return;
    setSelectedLineIds((prev) =>
      prev.includes(lineId) ? prev.filter((id) => id !== lineId) : [...prev, lineId]
    );
  }

  function verify() {
    if (checked || sessionEnded) return;
    setChecked(true);
    setTotals((prev) => {
      const nextQ = prev.questions + 1;
      const nextC = prev.correct + (isCorrect ? 1 : 0);
      const nextW = prev.wrong + (isCorrect ? 0 : 1);
      const nextS = isCorrect ? prev.streak + 1 : 0;
      if (nextQ >= SESSION_QUESTIONS) setSessionEnded(true);
      return { questions: nextQ, correct: nextC, wrong: nextW, streak: nextS };
    });
  }

  function nextStation() {
    if (!canGoNext) return;
    const nextIndex = pickNextIndex(stations.length, usedStationIndexes, stationIndex);
    setStationIndex(nextIndex);
    setUsedStationIndexes((prev) => [...prev, nextIndex]);
    setSelectedLineIds([]);
    setChecked(false);
  }

  function restartSession() {
    const firstIndex = randomIndex(stations.length, null);
    setStationIndex(firstIndex);
    setUsedStationIndexes([firstIndex]);
    setSelectedLineIds([]);
    setChecked(false);
    setSessionEnded(false);
    setTotals({ questions: 0, correct: 0, wrong: 0, streak: 0 });
  }

  // ── Session end ────────────────────────────────────────────────────────────
  if (sessionEnded) {
    const percentage = Math.round((totals.correct / SESSION_QUESTIONS) * 100);
    return (
      <section className="rounded-[20px] border border-white/[0.07] bg-surface p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary">
          Sessione completata
        </p>
        <h2 className="mt-1 text-[20px] font-bold tracking-tight text-text-primary">
          Risultato finale
        </h2>

        {/* Score */}
        <div className="mt-4 rounded-[14px] border border-white/[0.07] bg-surface-el px-4 py-3.5">
          <p className="text-[12px] text-text-tertiary mb-1">Punteggio</p>
          <p className="text-[32px] font-extrabold tracking-tight text-text-primary leading-none">
            {totals.correct}
            <span className="text-[18px] text-text-tertiary font-semibold"> / {SESSION_QUESTIONS}</span>
          </p>
          <p className="mt-1.5 text-[13px] font-semibold text-text-secondary">{percentage}% corrette</p>
        </div>

        {/* Corrette / Errate */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-[12px] border border-white/[0.07] bg-surface-el px-3 py-2.5">
            <p className="text-[11px] text-text-tertiary mb-0.5">Corrette</p>
            <p className="text-[18px] font-bold" style={{ color: "#4ADE80" }}>{totals.correct}</p>
          </div>
          <div className="rounded-[12px] border border-white/[0.07] bg-surface-el px-3 py-2.5">
            <p className="text-[11px] text-text-tertiary mb-0.5">Errate</p>
            <p className="text-[18px] font-bold" style={{ color: "#F87171" }}>{totals.wrong}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={restartSession}
          className="mt-4 w-full rounded-[14px] bg-white px-4 py-3 text-[14px] font-bold text-bg
                     active:opacity-90 transition-opacity"
        >
          Ricomincia
        </button>
      </section>
    );
  }

  // ── Quiz card ──────────────────────────────────────────────────────────────
  return (
    <section className="rounded-[20px] border border-white/[0.07] bg-surface p-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary">
          Quiz linee
        </p>
        <p className="text-[12px] font-semibold text-text-tertiary">{progressLabel}</p>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 rounded-full bg-surface-el mb-4 overflow-hidden">
        <div
          className="h-full rounded-full bg-white/30 transition-all duration-300"
          style={{ width: `${(totals.questions / SESSION_QUESTIONS) * 100}%` }}
        />
      </div>

      <h2 className="text-[17px] font-bold tracking-tight text-text-primary mb-4">
        {t("quiz_line_question")}
      </h2>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: "Totali",   value: totals.questions, color: "text-text-primary"   },
          { label: "Corrette", value: totals.correct,   color: "text-[#4ADE80]"      },
          { label: "Errate",   value: totals.wrong,     color: "text-[#F87171]"      },
          { label: "Streak",   value: totals.streak,    color: "text-text-secondary" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-[10px] border border-white/[0.07] bg-surface-el px-2 py-2">
            <p className="text-[10px] text-text-tertiary">{label}</p>
            <p className={`text-[15px] font-bold leading-tight ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Station card */}
      <div className="rounded-[14px] border border-white/[0.07] bg-surface-el px-4 py-3.5 mb-4">
        <p className="text-[11px] text-text-tertiary mb-1">Fermata</p>
        <p className="text-[22px] font-extrabold tracking-tight text-text-primary leading-tight">
          {currentStation.name}
        </p>
      </div>

      {/* Line buttons */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {lines.map((line) => {
          const selected = selectedLineIds.includes(line.id);
          const bg       = getLineBg(line.id);
          const textCol  = getLineTextColor(line.id);

          // After check: show correct/wrong state
          let btnStyle: React.CSSProperties;
          if (checked) {
            const isInCorrect  = currentStation.lines.includes(line.id);
            const wasSelected  = selectedLineIds.includes(line.id);
            if (isInCorrect && wasSelected) {
              // correct selection
              btnStyle = { backgroundColor: bg, color: textCol, borderColor: bg };
            } else if (isInCorrect && !wasSelected) {
              // missed — show correct with ring
              btnStyle = { backgroundColor: `${bg}44`, color: bg, borderColor: bg };
            } else if (!isInCorrect && wasSelected) {
              // wrong selection
              btnStyle = { backgroundColor: "#F871711A", color: "#F87171", borderColor: "#F87171" };
            } else {
              // unselected and wrong — dim
              btnStyle = { backgroundColor: "transparent", color: "#555A75", borderColor: "rgba(255,255,255,0.05)" };
            }
          } else if (selected) {
            btnStyle = { backgroundColor: bg, color: textCol, borderColor: bg };
          } else {
            btnStyle = { backgroundColor: "#1C1F30", color: "#8890B0", borderColor: "rgba(255,255,255,0.07)" };
          }

          return (
            <button
              key={line.id}
              type="button"
              onClick={() => toggleLine(line.id)}
              disabled={checked}
              className="rounded-[12px] border px-3 py-2.5 text-[14px] font-bold
                         transition-all duration-150 active:scale-[0.97]"
              style={btnStyle}
            >
              {line.name}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      <div className="min-h-[28px] mb-4">
        {checked && (
          <p
            className="text-[13px] font-semibold"
            style={{ color: isCorrect ? "#4ADE80" : "#F87171" }}
          >
            {isCorrect
              ? "✓ Corretto!"
              : `✗ Errato. Linee corrette: ${currentStation.lines
                  .map((id) => id.replace("m", "M"))
                  .join(", ")}`}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={verify}
          disabled={selectedLineIds.length === 0 || checked}
          className="flex-1 rounded-[14px] bg-white px-4 py-3 text-[14px] font-bold text-bg
                     disabled:opacity-30 active:opacity-90 transition-opacity"
        >
          Verifica
        </button>
        <button
          type="button"
          onClick={nextStation}
          disabled={!canGoNext}
          className="rounded-[14px] border border-white/[0.07] bg-surface-el px-4 py-3
                     text-[14px] font-semibold text-text-secondary
                     disabled:opacity-30 active:opacity-80 transition-opacity"
        >
          Prossima
        </button>
      </div>
    </section>
  );
}
