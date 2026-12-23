"use client";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { useReportScore } from "@/components/exercises/ExerciseScores";
import { ScoreMessage } from "@/components/exercises/ScoreMessage";
export function QuizBlock({ blockId, prompt, options, correctOption, explanation }: { blockId: string; prompt: string; options: string[]; correctOption: number; explanation?: string | null }) {
  const t = useTranslations("content.quiz"); const [selected, setSelected] = useState<number | null>(null); const [result, setResult] = useState(""); const name = useId(); const report = useReportScore(blockId); const [score, setScore] = useState<number | null>(null);
  return <fieldset className="rounded-lg border border-line p-4"><legend className="px-2 font-semibold">{prompt}</legend><div className="grid gap-2">{options.map((option, index) => <label key={`${option}-${index}`} className="flex min-h-11 items-center gap-3"><input type="radio" name={name} value={index} checked={selected === index} onChange={() => { setSelected(index); setResult(""); setScore(null); }} />{option}</label>)}</div><button type="button" className="mt-3 min-h-11 rounded bg-primary px-4 text-on-primary" onClick={() => { setResult(selected === correctOption ? `${t("correct")} ${explanation ?? ""}` : selected === null ? t("choose") : t("incorrect")); if (selected !== null) { const points = selected === correctOption ? 1 : 0; setScore(points); report(points); } }}>{t("check")}</button><p role="status" aria-live="polite" className="mt-2">{result}{score !== null ? <ScoreMessage score={score} total={1} className="mt-1" /> : null}</p></fieldset>;
}
