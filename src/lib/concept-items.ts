import type { QuizItem } from "./types";
import { CONCEPT_PROBLEMS } from "@/data/problems-concept";

/** The checks of the concept problems as quiz items, so that they are proven in the same way. */
export const CONCEPT_ITEMS: QuizItem[] = CONCEPT_PROBLEMS.flatMap((p) =>
  p.checks.map((c): QuizItem => ({
    id: `check:${p.id}:${c.id}`, topic: p.id, d: 2, prompt: c.prompt, stim: { id: p.id, title: p.title, body: p.statement },
    ...(c.type === "mcq" ? { options: c.options } : { tol: c.tol }), answer: c.answer, explain: c.explain,
  })),
);
