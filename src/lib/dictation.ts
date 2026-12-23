/** Compares a typed sentence with the spoken one, word by word. Case and punctuation don't count. */
export type Mark = { word: string; state: "right" | "missing" | "extra" };
const words = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, " ").split(/\s+/).filter(Boolean);
export function markDictation(target: string, typed: string): { marks: Mark[]; right: number; total: number } {
  const a = words(target), b = words(typed);
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const marks: Mark[] = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { marks.push({ word: a[i], state: "right" }); i++; j++; }
    else if (i < a.length && (j >= b.length || L[i + 1][j] >= L[i][j + 1])) marks.push({ word: a[i++], state: "missing" });
    else marks.push({ word: b[j++], state: "extra" });
  }
  return { marks, right: L[0][0], total: a.length };
}
export const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
