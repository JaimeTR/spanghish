/** Puntos y mensajes de desempeño (sin acceso a datos: se prueban solos). */
export type Tier = "practice" | "good" | "great" | "champion";

/** 0–49 practica más · 50–69 lo haces bien · 70–89 eres genial · 90–100 campeón. */
export function tierFor(percent: number): Tier {
  if (percent >= 90) return "champion";
  if (percent >= 70) return "great";
  if (percent >= 50) return "good";
  return "practice";
}

/** Porcentaje redondeado hacia abajo (89,6 % todavía no es 90 %). */
export function percentOf(score: number, total: number): number {
  return total > 0 ? Math.floor((score * 100) / total) : 0;
}

export type ScorableBlock = { id: string; kind: string; game_type: string | null; game_data: unknown };

/** Puntos que vale un bloque; 0 si no se puntúa. La base repite esta regla (0043). */
export function blockTotal(block: ScorableBlock): number {
  if (block.kind === "quiz") return 1;
  if (block.kind !== "game" || block.game_type === "flashcards") return 0;
  const items = (block.game_data as { items?: unknown } | null)?.items;
  return Array.isArray(items) ? items.length : 0;
}

export type Summary = { score: number; total: number; percent: number; done: number; exercises: number };

/** Suma los ejercicios; los que aún no se hicieron cuentan como 0 puntos. */
export function summarize(totals: Readonly<Record<string, number>>, best: Readonly<Record<string, number>>): Summary {
  let score = 0;
  let total = 0;
  let done = 0;
  const ids = Object.keys(totals).filter((id) => totals[id]! > 0);
  for (const id of ids) {
    total += totals[id]!;
    const result = best[id];
    if (result !== undefined) {
      done += 1;
      score += Math.min(result, totals[id]!);
    }
  }
  return { score, total, percent: percentOf(score, total), done, exercises: ids.length };
}
