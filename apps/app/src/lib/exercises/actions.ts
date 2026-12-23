"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ blockId: z.uuid(), score: z.number().int().min(0).max(30) });

/** Guarda el resultado de un ejercicio. La base comprueba quién es, qué puede leer y el total. */
export async function saveExerciseResult(blockId: string, score: number): Promise<boolean> {
  const parsed = schema.safeParse({ blockId, score });
  if (!parsed.success) return false;
  const { error } = await (await createClient()).rpc("save_exercise_result", { p_block_id: parsed.data.blockId, p_score: parsed.data.score });
  return !error;
}
