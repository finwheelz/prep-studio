import type { QuizItem } from "./types";
import manifest from "@/data/verified.json";

/**
 * Proof manifest. Only scripts/verify-items.mts writes src/data/verified.json: one entry per proven item,
 * "<hash> <level> <date>". Editing an item's prompt, options, answer, tolerance or stimulus changes the
 * hash, so the item drops out of the site until it is proven again. CI re-runs every proof.
 */
export type Level = "C" | "E" | "X" | "D";

/** What each level means, in words a learner can trust. D is a review by AI models, not a proof. */
export const LEVELS: Record<Level, { short: string; long: string }> = {
  C: { short: "Answer computed", long: "A script worked out this answer from the numbers in the question." },
  E: { short: "Code was run", long: "The code was run and it produced this answer." },
  X: { short: "All cases checked", long: "A script tried every possible case. Only this answer fits." },
  D: { short: "Reviewed by AI", long: "Two AI models answered this without seeing the key and both agreed with it. A third tried to argue for another option and could not. No person has checked it." },
};

const fnv = (s: string) => {
  let h = 0x811c9dc5; // FNV-1a, 32-bit
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
};
export function itemHash(q: Pick<QuizItem, "prompt" | "options" | "answer" | "tol" | "stim">): string {
  return fnv(JSON.stringify([q.prompt, q.options ?? null, q.answer, q.tol ?? null, ...(q.stim ? [q.stim.body] : [])]));
}
/** Hash of what a blind solver saw: no key, so a review also catches a key changed later. */
export function questionHash(q: Pick<QuizItem, "prompt" | "options" | "stim">): string {
  return fnv(JSON.stringify([q.prompt, q.options ?? null, q.stim?.body ?? null]));
}

const M = manifest as Record<string, string>;
/** The item's current proof, or null when it has none or has changed since. */
export function proofOf(q: QuizItem): { level: Level; date: string } | null {
  const [hash, level, date] = (M[q.id] ?? "").split(" ");
  return hash && hash === itemHash(q) ? { level: level as Level, date } : null;
}
