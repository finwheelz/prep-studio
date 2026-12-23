/**
 * Figures for non-verbal reasoning, written as a ```fig fence: {"cols": 3, "cells": ["arr:90", "tri::1*3 h0", "?"]}.
 * A cell holds tokens separated by spaces; they are drawn on top of each other. "?" is the missing cell.
 *   arr sq cir tri dia n5..n8   shape, then ":turn in degrees" (clockwise) and ":fill" (0 empty, 1 full, 2 grey)
 *     *3   three small copies in a row        @0..@7   small, on the edge of the cell, clockwise from the top left corner
 *   h0 h1 h2 v0 v1 v2 d1 d2     lines: across (top, middle, bottom), down (left, middle, right), diagonal \ and /
 *   k5                          five dots
 *   g010111010                  3 x 3 small squares, 1 = full, row by row
 */
export interface FigSpec { cols: number; cells: string[] }
export interface Token { name: string; turn: number; fill: number; copies: number; at: number | null }
export function parseToken(t: string): Token {
  const m = /^([a-z]+\d*)(?::(\d*))?(?::(\d))?(?:\*(\d))?(?:@(\d))?$/.exec(t);
  if (!m) throw new Error(`figure token not understood: ${t}`);
  return { name: m[1], turn: Number(m[2] || 0), fill: Number(m[3] || 0), copies: Number(m[4] || 1), at: m[5] === undefined ? null : Number(m[5]) };
}
const NAMES: Record<string, string> = { arr: "arrow", sq: "square", cir: "circle", tri: "triangle", dia: "diamond", n5: "pentagon", n6: "hexagon", n7: "shape with 7 sides", n8: "octagon", n3: "triangle", n4: "square" };
const LINES: Record<string, string> = { h0: "line across the top", h1: "line across the middle", h2: "line across the bottom", v0: "line down the left", v1: "line down the middle", v2: "line down the right", d1: "diagonal from top left to bottom right", d2: "diagonal from bottom left to top right" };
const WAYS = ["up", "up and right", "right", "down and right", "down", "down and left", "left", "up and left"];
const PLACES = ["top left", "top middle", "top right", "middle right", "bottom right", "bottom middle", "bottom left", "middle left"];
/** Words for screen readers, for the text of a review and for AI reviewers who can't see the drawing. */
export function sayCell(cell: string): string {
  if (cell === "?") return "missing";
  if (!cell.trim()) return "empty";
  return cell.split(" ").map((t) => {
    if (LINES[t]) return LINES[t];
    if (/^k\d+$/.test(t)) return `${t.slice(1)} dots`;
    if (/^g[01]{9}$/.test(t)) return `3 by 3 squares, full ones marked x: ${t.slice(1).replace(/1/g, "x").replace(/0/g, "o").match(/.../g)!.join(" / ")}`;
    const k = parseToken(t);
    return `${k.copies > 1 ? k.copies + " " : ""}${["empty ", "black ", "grey "][k.fill]}${NAMES[k.name] ?? k.name}${k.copies > 1 ? "s" : ""}${k.name === "arr" ? ` pointing ${WAYS[(k.turn / 45) % 8]}` : k.turn ? ` turned ${k.turn}° clockwise` : ""}${k.at !== null ? ` at the ${PLACES[k.at]}` : ""}`;
  }).join(" and ");
}
export const sayFig = (f: FigSpec) => (f.cells.length === 1 ? sayCell(f.cells[0]) : f.cells.map((c, i) => `${f.cells.length > f.cols ? `row ${Math.floor(i / f.cols) + 1}, place ${(i % f.cols) + 1}` : `figure ${i + 1}`}: ${sayCell(c)}`).join("; "));
/** A question text with every figure replaced by words. */
export const wordsForFigs = (s: string) => s.replace(/```fig\n([\s\S]*?)\n```/g, (_, j) => `[${sayFig(JSON.parse(j) as FigSpec)}]`);
