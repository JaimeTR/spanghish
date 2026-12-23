"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { saveExerciseResult } from "@/lib/exercises/actions";
import { summarize } from "@/lib/exercises/score";
import { ScoreMessage } from "./ScoreMessage";

type Scores = { totals: Record<string, number>; best: Record<string, number>; failed: boolean; report: (blockId: string, score: number) => void };

const Context = createContext<Scores | null>(null);

/** Informa el resultado de un ejercicio. Fuera del proveedor (vista previa) no guarda nada. */
export function useReportScore(blockId: string) {
  const report = useContext(Context)?.report;
  return useCallback((score: number) => report?.(blockId, score), [report, blockId]);
}

/** Puntos de una lección: guarda cada resultado y mantiene la mejor puntuación a la vista. */
export function ExerciseScores({ totals, initial, children }: { totals: Record<string, number>; initial: Record<string, number>; children: ReactNode }) {
  const [best, setBest] = useState(initial);
  const [failed, setFailed] = useState(false);
  const report = useCallback((blockId: string, score: number) => {
    setBest((current) => ({ ...current, [blockId]: Math.max(score, current[blockId] ?? 0) }));
    saveExerciseResult(blockId, score).then((ok) => setFailed(!ok), () => setFailed(true));
  }, []);
  return <Context.Provider value={{ totals, best, failed, report }}>{children}</Context.Provider>;
}

/** Resumen al final de la lección. */
export function LessonScore() {
  const t = useTranslations("exercises");
  const scores = useContext(Context);
  if (!scores) return null;
  const s = summarize(scores.totals, scores.best);
  if (s.exercises === 0) return null;
  return (
    <section aria-labelledby="lesson-score" className="mt-8 rounded-lg border-2 border-structure bg-surface p-5">
      <h2 id="lesson-score" className="text-xl font-bold text-text">{t("title")}</h2>
      <div role="status">
        {s.done === 0 ? (
          <p className="mt-2 text-text-muted">{t("notStarted", { exercises: s.exercises })}</p>
        ) : (
          <>
            <p className="mt-2 text-text-muted">{t("line", { score: s.score, total: s.total, done: s.done, exercises: s.exercises })}</p>
            <ScoreMessage score={s.score} total={s.total} className="mt-1 text-2xl" />
          </>
        )}
      </div>
      {scores.failed ? <p role="alert" className="mt-2 font-semibold text-danger">{t("saveFailed")}</p> : null}
    </section>
  );
}
