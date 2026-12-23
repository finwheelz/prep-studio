import { Fragment, useId } from "react";
import { parseToken, sayCell, sayFig, type FigSpec } from "@/lib/fig";

const C = 80, M = 40, IN = 12, OUT = C - IN;
const LINE: Record<string, [number, number, number, number]> = { h0: [IN, 20, OUT, 20], h1: [IN, M, OUT, M], h2: [IN, 60, OUT, 60], v0: [20, IN, 20, OUT], v1: [M, IN, M, OUT], v2: [60, IN, 60, OUT], d1: [IN, IN, OUT, OUT], d2: [IN, OUT, OUT, IN] };
const EDGE = [[16, 16], [M, 16], [64, 16], [64, M], [64, 64], [M, 64], [16, 64], [16, M]];
const DOTS: Record<number, number[]> = { 1: [4], 2: [3, 5], 3: [1, 6, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
const poly = (n: number, r: number, start = -90) => Array.from({ length: n }, (_, i) => { const a = ((start + (360 * i) / n) * Math.PI) / 180; return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`; }).join(" ");

function Shape({ name, r, turn, fill }: { name: string; r: number; turn: number; fill: number }) {
  const f = fill === 1 ? "currentColor" : "none", w = r > 14 ? 2 : 1.75;
  const p = { fill: f, stroke: "currentColor", strokeWidth: w, strokeLinejoin: "round" as const, ...(fill === 2 ? { fill: "currentColor", fillOpacity: 0.3 } : {}) };
  const n = name === "tri" ? 3 : /^n\d$/.test(name) ? Number(name[1]) : 0;
  return (
    <g transform={`rotate(${turn})`}>
      {name === "arr" ? <><line x1={0} y1={r} x2={0} y2={-r} stroke="currentColor" strokeWidth={r > 14 ? 2.5 : 2} /><path d={`M0 ${-r} L${r * 0.42} ${-r * 0.4} L${-r * 0.42} ${-r * 0.4} Z`} fill="currentColor" /></>
        : name === "cir" ? <circle r={r * 0.9} {...p} />
        : name === "sq" ? <rect x={-r * 0.8} y={-r * 0.8} width={r * 1.6} height={r * 1.6} {...p} />
        : name === "dia" ? <polygon points={poly(4, r)} {...p} />
        : <polygon points={poly(n, r)} {...p} />}
    </g>
  );
}
function Cell({ cell }: { cell: string }) {
  if (cell === "?") return <text x={M} y={M + 9} textAnchor="middle" fontSize={26} fill="currentColor" opacity={0.55}>?</text>;
  return (
    <>
      {cell.split(" ").filter(Boolean).map((t, i) => {
        if (LINE[t]) { const [x1, y1, x2, y2] = LINE[t]; return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" />; }
        if (/^k\d$/.test(t)) return <g key={i}>{DOTS[Number(t[1])].map((d) => <circle key={d} cx={20 + 20 * (d % 3)} cy={20 + 20 * Math.floor(d / 3)} r={5} fill="currentColor" />)}</g>;
        if (/^g[01]{9}$/.test(t)) return <g key={i}>{[...t.slice(1)].map((b, d) => <rect key={d} x={14.5 + 17 * (d % 3)} y={14.5 + 17 * Math.floor(d / 3)} width={17} height={17} fill={b === "1" ? "currentColor" : "none"} fillOpacity={0.8} stroke="currentColor" strokeWidth={1} />)}</g>;
        const k = parseToken(t);
        if (k.at !== null) return <g key={i} transform={`translate(${EDGE[k.at][0]} ${EDGE[k.at][1]})`}><Shape name={k.name} r={8} turn={k.turn} fill={k.fill} /></g>;
        if (k.copies > 1) return <Fragment key={i}>{Array.from({ length: k.copies }, (_, j) => <g key={j} transform={`translate(${M + (j - (k.copies - 1) / 2) * (k.copies > 3 ? 17 : 22)} ${M})`}><Shape name={k.name} r={k.copies > 3 ? 7.5 : 9.5} turn={k.turn} fill={k.fill} /></g>)}</Fragment>;
        return <g key={i} transform={`translate(${M} ${M + (k.name === "tri" && !k.turn ? 3 : 0)})`}><Shape name={k.name} r={24} turn={k.turn} fill={k.fill} /></g>;
      })}
    </>
  );
}

/** Draws a ```fig fence. One cell is an option, several are a series or a matrix. */
export function Fig({ source }: { source: string }) {
  const id = useId();
  let f: FigSpec;
  try { f = JSON.parse(source); f.cells.forEach(sayCell); } catch { return <pre><code>{source}</code></pre>; }
  const cols = Math.min(f.cols, f.cells.length), rows = Math.ceil(f.cells.length / cols), one = f.cells.length === 1;
  return (
    <svg role="img" aria-labelledby={id} viewBox={`-1 -1 ${cols * C + 2} ${rows * C + 2}`} style={{ width: one ? 64 : cols * 72, maxWidth: "100%" }} className={one ? "text-fg" : "text-fg my-2"}>
      <title id={id}>{sayFig(f)}</title>
      {f.cells.map((c, i) => (
        <g key={i} transform={`translate(${(i % cols) * C} ${Math.floor(i / cols) * C})`}>
          <rect width={C} height={C} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1} />
          <Cell cell={c} />
        </g>
      ))}
    </svg>
  );
}
