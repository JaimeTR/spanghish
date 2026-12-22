import { useTranslations } from "next-intl";
import { percentOf, tierFor } from "@/lib/exercises/score";

/** El mensaje de ánimo que corresponde a un porcentaje de aciertos. */
export function ScoreMessage({ score, total, className = "" }: { score: number; total: number; className?: string }) {
  const t = useTranslations("encouragement");
  const percent = percentOf(score, total);
  return (
    <span className={`block font-bold text-structure ${className}`}>
      {percent}% · {t(tierFor(percent))}
    </span>
  );
}
