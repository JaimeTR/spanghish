import { describe, expect, it } from "vitest";
import { blockTotal, percentOf, summarize, tierFor } from "./score";

describe("tierFor", () => {
  it.each([
    [0, "practice"],
    [20, "practice"],
    [49, "practice"],
    [50, "good"],
    [69, "good"],
    [70, "great"],
    [89, "great"],
    [90, "champion"],
    [100, "champion"],
  ])("%i %% -> %s", (percent, tier) => expect(tierFor(percent)).toBe(tier));
});

describe("percentOf", () => {
  it("rounds down and tolerates an empty total", () => {
    expect(percentOf(2, 3)).toBe(66);
    expect(percentOf(0, 0)).toBe(0);
  });
});

describe("blockTotal", () => {
  const block = (kind: string, game_type: string | null = null, game_data: unknown = null) => ({ id: "x", kind, game_type, game_data });
  it("scores quizzes and games, not flashcards or text", () => {
    expect(blockTotal(block("quiz"))).toBe(1);
    expect(blockTotal(block("game", "fill", { items: [1, 2, 3] }))).toBe(3);
    expect(blockTotal(block("game", "flashcards", { items: [1, 2] }))).toBe(0);
    expect(blockTotal(block("text"))).toBe(0);
  });
});

describe("summarize", () => {
  it("counts undone exercises as zero points", () => {
    expect(summarize({ a: 4, b: 1, c: 0 }, { a: 3 })).toEqual({ score: 3, total: 5, percent: 60, done: 1, exercises: 2 });
  });
});
