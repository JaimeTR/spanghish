// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import es from "../../../messages/es.json";
import { GameBlock } from "../content/GameBlock";
import { ExerciseScores, LessonScore } from "./ExerciseScores";

const save = vi.hoisted(() => vi.fn(async () => true));
vi.mock("@/lib/exercises/actions", () => ({ saveExerciseResult: save }));

describe("lesson exercise points", () => {
  it("saves the matched pairs without mistakes and shows the lesson message", () => {
    render(
      <NextIntlClientProvider locale="es" messages={es}>
        <ExerciseScores totals={{ b1: 2 }} initial={{}}>
          <GameBlock blockId="b1" gameType="match" title="Unir" items={[{ a: "uno", b: "one" }, { a: "dos", b: "two" }]} />
          <LessonScore />
        </ExerciseScores>
      </NextIntlClientProvider>,
    );
    const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    click("uno");
    click("two"); // error: "uno" ya no puntúa
    click("uno");
    click("one");
    click("dos");
    click("two");
    expect(save).toHaveBeenCalledExactlyOnceWith("b1", 1);
    expect(screen.getAllByText(`50% · ${es.encouragement.good}`)).toHaveLength(2);
  });
});
