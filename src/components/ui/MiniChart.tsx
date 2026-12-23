"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

/**
 * Small SVG charts for data-interpretation questions, embedded in markdown as a ```chart fence:
 *   {"type": "...", "title": "...", "unit": "...", "labels": [...], "series": [{"name": "...", "values": [...]}]}
 * Types: bar (grouped when there are several series), line, pie, stack, stack100 (values are shares that add to 100),
 * waterfall (one series of changes; "totals" lists the positions that hold a total), combo (series 1 as bars on the
 * left scale, series 2 as a line on the right scale "unit2": real tests use it, so it is here to practise on),
 * scatter (series 1 against "x"; "labels" name the points).
 * DI questions need exact readings, so every bar, point and slice carries its value (as OA charts do).
 * Colours are the validated categorical slots in fixed order (globals.css --series-N), never cycled.
 */
export interface ChartSpec {
  type: "bar" | "line" | "pie" | "stack" | "stack100" | "waterfall" | "combo" | "scatter";
  title?: string;
  unit?: string;
  unit2?: string;
  totals?: number[];
  x?: number[];
  xLabel?: string;
  labels: string[];
  series: { name: string; values: number[] }[];
}

const FULL = 520;
/** Beyond this the chart stops growing. Below it, drawing units equal pixels, so text is never enlarged. */
const WIDEST = 760;
/** Drawing width in chart units. It follows the space on screen, so text keeps its size on a phone. */
const Width = createContext(FULL);
const H = 260;
const PAD = { l: 48, r: 12, t: 30, b: 38 };
const color = (i: number) => `rgb(var(--series-${(i % 5) + 1}))`;

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}
const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString("en-IN") : v.toFixed(1));

/** A label of several words breaks once, where the longer half is shortest. */
function lines(label: string): string[] {
  const w = label.split(" ");
  if (w.length < 2 || label.length < 9) return [label];
  const cuts = w.slice(1).map((_, i) => [w.slice(0, i + 1).join(" "), w.slice(i + 1).join(" ")]);
  return cuts.reduce((a, b) => (Math.max(...b.map((x) => x.length)) < Math.max(...a.map((x) => x.length)) ? b : a));
}

function Legend({ series }: { series: ChartSpec["series"] }) {
  if (series.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 pt-1 text-xs text-muted">
      {series.map((s, i) => (
        <span key={s.name} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: color(i) }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

function Axes({ max, unit, right = PAD.r }: { max: number; unit?: string; right?: number }) {
  const W = useContext(Width);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const y = (v: number) => PAD.t + (H - PAD.t - PAD.b) * (1 - v / max);
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - right} y1={y(t)} y2={y(t)} stroke="rgb(var(--line))" strokeWidth={1} />
          <text x={PAD.l - 6} y={y(t) + 4} textAnchor="end" fontSize={13} fill="rgb(var(--faint))">{fmt(t)}</text>
        </g>
      ))}
      {unit && <text x={PAD.l} y={14} fontSize={13} fill="rgb(var(--faint))">{unit}</text>}
    </g>
  );
}

function Bar({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const max = niceMax(Math.max(...spec.series.flatMap((s) => s.values)));
  const n = spec.labels.length, k = spec.series.length;
  const band = (W - PAD.l - PAD.r) / n;
  const gap = 2;
  const bw = Math.min(36, (band * 0.7 - gap * (k - 1)) / k);
  const plotH = H - PAD.t - PAD.b;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      <Axes max={max} unit={spec.unit} />
      {spec.labels.map((lab, i) => {
        const x0 = PAD.l + i * band + (band - (bw * k + gap * (k - 1))) / 2;
        return (
          <g key={lab}>
            {spec.series.map((s, j) => {
              const v = s.values[i];
              const h = (v / max) * plotH;
              const x = x0 + j * (bw + gap);
              return (
                <g key={s.name}>
                  <path d={`M${x},${PAD.t + plotH} V${PAD.t + plotH - h + 3} Q${x},${PAD.t + plotH - h} ${x + 3},${PAD.t + plotH - h} H${x + bw - 3} Q${x + bw},${PAD.t + plotH - h} ${x + bw},${PAD.t + plotH - h + 3} V${PAD.t + plotH} Z`} fill={color(j)}>
                    <title>{`${s.name}, ${lab}: ${fmt(v)}`}</title>
                  </path>
                  <text x={x + bw / 2} y={PAD.t + plotH - h - 4} textAnchor="middle" fontSize={13} fill="rgb(var(--fg))">{fmt(v)}</text>
                </g>
              );
            })}
            {lines(lab).map((t, q) => <text key={q} x={PAD.l + i * band + band / 2} y={H - PAD.b + 16 + q * 15} textAnchor="middle" fontSize={14} fill="rgb(var(--muted))">{t}</text>)}
          </g>
        );
      })}
    </svg>
  );
}

function Line({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const max = niceMax(Math.max(...spec.series.flatMap((s) => s.values)));
  const n = spec.labels.length;
  const plotH = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + 16 + (i * (W - PAD.l - PAD.r - 32)) / Math.max(1, n - 1);
  const y = (v: number) => PAD.t + plotH * (1 - v / max);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      <Axes max={max} unit={spec.unit} />
      {spec.labels.map((lab, i) => (
        <text key={lab} x={x(i)} y={H - PAD.b + 16} textAnchor="middle" fontSize={14} fill="rgb(var(--muted))">{lab}</text>
      ))}
      {spec.series.map((s, j) => (
        <g key={s.name}>
          <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={color(j)} strokeWidth={2} strokeLinejoin="round" />
          {s.values.map((v, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(v)} r={4} fill={color(j)} stroke="rgb(var(--panel))" strokeWidth={2}>
                <title>{`${s.name}, ${spec.labels[i]}: ${fmt(v)}`}</title>
              </circle>
              <text x={x(i)} y={y(v) + (j % 2 ? 16 : -9)} textAnchor="middle" fontSize={13} fill="rgb(var(--fg))">{fmt(v)}</text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function Pie({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const vals = spec.series[0].values;
  const total = vals.reduce((a, b) => a + b, 0);
  const cx = W / 2, cy = H / 2 + 6, r = W < 420 ? 62 : 84;
  let a0 = -Math.PI / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      {vals.map((v, i) => {
        const a1 = a0 + (v / total) * 2 * Math.PI;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`;
        const mid = (a0 + a1) / 2;
        const lx = cx + (r + 12) * Math.cos(mid), ly = cy + (r + 20) * Math.sin(mid);
        const el = (
          <g key={i}>
            <path d={p} fill={color(i)} stroke="rgb(var(--panel))" strokeWidth={2}>
              <title>{`${spec.labels[i]}: ${fmt(v)}${spec.unit ?? ""}`}</title>
            </path>
            <text x={lx} y={ly - 3} textAnchor={Math.abs(Math.cos(mid)) < 0.3 ? "middle" : Math.cos(mid) > 0 ? "start" : "end"} fontSize={13} fill="rgb(var(--fg))">
              {spec.labels[i]}
              <tspan x={lx} dy={15}>{fmt(v)}{spec.unit ?? ""}</tspan>
            </text>
          </g>
        );
        a0 = a1;
        return el;
      })}
    </svg>
  );
}

/** Stacked bars. Each segment's value sits beside it in text ink, so it stays readable on every colour. */
function Stack({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const full = spec.type === "stack100";
  const sums = spec.labels.map((_, i) => spec.series.reduce((a, s) => a + s.values[i], 0));
  const max = full ? 100 : niceMax(Math.max(...sums));
  const band = (W - PAD.l - PAD.r) / spec.labels.length, bw = Math.min(44, band * 0.4), plotH = H - PAD.t - PAD.b;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      <Axes max={max} unit={spec.unit} />
      {spec.labels.map((lab, i) => {
        const x = PAD.l + i * band + band / 2 - bw / 2 - 12;
        let base = 0;
        return (
          <g key={lab}>
            {spec.series.map((s, j) => {
              const v = s.values[i], h = (v / max) * plotH, y = PAD.t + plotH - (base / max) * plotH - h;
              base += v;
              return (
                <g key={s.name}>
                  <rect x={x} y={y + 1} width={bw} height={Math.max(0, h - 2)} fill={color(j)}><title>{`${s.name}, ${lab}: ${fmt(v)}`}</title></rect>
                  <text x={x + bw + 5} y={y + h / 2 + 4.5} fontSize={13} fill="rgb(var(--fg))">{fmt(v)}{full ? "%" : ""}</text>
                </g>
              );
            })}
            {!full && <text x={x + bw / 2} y={PAD.t + plotH - (base / max) * plotH - 5} textAnchor="middle" fontSize={13} fontWeight={600} fill="rgb(var(--fg))">{fmt(base)}</text>}
            <text x={x + bw / 2} y={H - PAD.b + 16} textAnchor="middle" fontSize={14} fill="rgb(var(--muted))">{lab}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Waterfall({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const v = spec.series[0].values, tot = new Set(spec.totals ?? []);
  let run = 0;
  const bars = v.map((x, i) => { const from = tot.has(i) ? 0 : run; const to = tot.has(i) ? x : run + x; run = to; return { from, to, total: tot.has(i), x }; });
  const max = niceMax(Math.max(...bars.flatMap((b) => [b.from, b.to])));
  const band = (W - PAD.l - PAD.r) / v.length, bw = Math.min(46, band * 0.62), plotH = H - PAD.t - PAD.b;
  const y = (n: number) => PAD.t + plotH * (1 - n / max);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      <Axes max={max} unit={spec.unit} />
      {bars.map((b, i) => {
        const x = PAD.l + i * band + (band - bw) / 2, top = Math.min(y(b.from), y(b.to));
        return (
          <g key={spec.labels[i]}>
            {i < bars.length - 1 && <line x1={x + bw} x2={x + band} y1={y(b.to)} y2={y(b.to)} stroke="rgb(var(--faint))" strokeDasharray="3 3" />}
            <rect x={x} y={top} width={bw} height={Math.max(1, Math.abs(y(b.from) - y(b.to)))} fill={b.total ? "rgb(var(--faint))" : color(b.x < 0 ? 1 : 0)}><title>{`${spec.labels[i]}: ${fmt(b.x)}`}</title></rect>
            <text x={x + bw / 2} y={top - 5} textAnchor="middle" fontSize={13} fill="rgb(var(--fg))">{b.total ? fmt(b.x) : (b.x < 0 ? "−" : "+") + fmt(Math.abs(b.x))}</text>
            <text x={x + bw / 2} y={H - PAD.b + 16} textAnchor="middle" fontSize={12.5} fill="rgb(var(--muted))">{spec.labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Combo({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const [a, b] = spec.series, maxA = niceMax(Math.max(...a.values) * 1.25), maxB = niceMax(Math.max(...b.values) * 1.1), R = 44;
  const band = (W - PAD.l - R) / spec.labels.length, bw = Math.min(38, band * 0.5), plotH = H - PAD.t - PAD.b;
  const cx = (i: number) => PAD.l + i * band + band / 2, y = (v: number, m: number) => PAD.t + plotH * (1 - v / m);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      <Axes max={maxA} right={R} />
      {[0, 0.25, 0.5, 0.75, 1].map((f) => <text key={f} x={W - R + 6} y={y(f, 1) + 4} fontSize={13} fill="rgb(var(--faint))">{fmt(f * maxB)}</text>)}
      {spec.labels.map((lab, i) => (
        <g key={lab}>
          <rect x={cx(i) - bw / 2} y={y(a.values[i], maxA)} width={bw} height={(a.values[i] / maxA) * plotH} fill={color(0)}><title>{`${a.name}, ${lab}: ${fmt(a.values[i])}`}</title></rect>
          <text x={cx(i)} y={PAD.t + plotH - 6} textAnchor="middle" fontSize={13} fontWeight={600} fill="rgb(var(--fg))" stroke="rgb(var(--panel))" strokeWidth={3} paintOrder="stroke">{fmt(a.values[i])}</text>
          <text x={cx(i)} y={H - PAD.b + 16} textAnchor="middle" fontSize={14} fill="rgb(var(--muted))">{lab}</text>
        </g>
      ))}
      <polyline points={b.values.map((v, i) => `${cx(i)},${y(v, maxB)}`).join(" ")} fill="none" stroke={color(1)} strokeWidth={2} />
      {b.values.map((v, i) => (
        <g key={i}>
          <circle cx={cx(i)} cy={y(v, maxB)} r={4} fill={color(1)} stroke="rgb(var(--panel))" strokeWidth={2}><title>{`${b.name}, ${spec.labels[i]}: ${fmt(v)}`}</title></circle>
          <text x={cx(i)} y={y(v, maxB) - 9} textAnchor="middle" fontSize={13} fill="rgb(var(--fg))" stroke="rgb(var(--panel))" strokeWidth={3} paintOrder="stroke">{fmt(v)}{spec.unit2 === "%" ? "%" : ""}</text>
        </g>
      ))}
    </svg>
  );
}

function Scatter({ spec }: { spec: ChartSpec }) {
  const W = useContext(Width);
  const xs = spec.x ?? [], ys = spec.series[0].values, mx = niceMax(Math.max(...xs)), my = niceMax(Math.max(...ys));
  const plotH = H - PAD.t - PAD.b - 10, X = (v: number) => PAD.l + (v / mx) * (W - PAD.l - PAD.r - 30), Y = (v: number) => PAD.t + plotH * (1 - v / my);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describe(spec)}>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={PAD.l} x2={W - PAD.r} y1={Y(f * my)} y2={Y(f * my)} stroke="rgb(var(--line))" />
          <text x={PAD.l - 6} y={Y(f * my) + 4} textAnchor="end" fontSize={13} fill="rgb(var(--faint))">{fmt(f * my)}</text>
          <text x={X(f * mx)} y={PAD.t + plotH + 17} textAnchor="middle" fontSize={13} fill="rgb(var(--faint))">{fmt(f * mx)}</text>
        </g>
      ))}
      <text x={PAD.l} y={14} fontSize={13} fill="rgb(var(--faint))">{spec.series[0].name}{spec.unit ? ` (${spec.unit})` : ""}</text>
      <text x={W - PAD.r} y={H - 6} textAnchor="end" fontSize={13} fill="rgb(var(--faint))">{spec.xLabel}</text>
      {ys.map((v, i) => (
        <g key={spec.labels[i]}>
          <circle cx={X(xs[i])} cy={Y(v)} r={5} fill={color(0)} stroke="rgb(var(--panel))" strokeWidth={2}><title>{`${spec.labels[i]}: ${fmt(xs[i])}, ${fmt(v)}`}</title></circle>
          <text x={X(xs[i]) + (xs[i] > mx * 0.7 ? 0 : 9)} y={Y(v) + (xs[i] > mx * 0.7 ? 20 : 4)} textAnchor={xs[i] > mx * 0.7 ? "middle" : "start"} fontSize={13} fill="rgb(var(--fg))">{spec.labels[i]} ({fmt(xs[i])}, {fmt(v)})</text>
        </g>
      ))}
    </svg>
  );
}

const DRAW = { bar: Bar, line: Line, pie: Pie, stack: Stack, stack100: Stack, waterfall: Waterfall, combo: Combo, scatter: Scatter } as const;

function describe(spec: ChartSpec) {
  if (spec.type === "scatter") return `${spec.title ?? "Scatter chart"}. ` + spec.labels.map((l, i) => `${l}: ${spec.xLabel} ${spec.x?.[i]}, ${spec.series[0].name} ${spec.series[0].values[i]}`).join("; ");
  return `${spec.title ?? spec.type + " chart"}. ` + spec.series.map((s) => `${s.name}: ${spec.labels.map((l, i) => `${l} ${s.values[i]}`).join(", ")}`).join("; ");
}

/** The narrowest drawing in which neighbouring labels do not touch. */
function minWidth(s: ChartSpec) {
  const n = s.labels.length, k = s.series.length, name = Math.max(...s.labels.flatMap((l) => (s.type === "bar" ? lines(l) : [l])).map((l) => l.length)) * 7.5 + 8;
  const value = Math.max(...s.series.flatMap((x) => x.values.map((v) => fmt(v).length))) * 7.5 + 5;
  const band = s.type === "bar" ? Math.max(name, k * value + 12) : s.type === "stack" || s.type === "stack100" ? Math.max(name, value + 62) : Math.max(name, value + 6);
  if (s.type === "pie") return 150 + 2 * Math.max(name, value);
  if (s.type === "scatter") return 340;
  return PAD.l + (s.type === "combo" ? 44 : PAD.r) + n * band;
}

export function MiniChart({ source }: { source: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(FULL);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const o = new ResizeObserver(() => el.clientWidth && setRoom(el.clientWidth));
    o.observe(el);
    return () => o.disconnect();
  }, []);
  let spec: ChartSpec;
  try {
    spec = JSON.parse(source);
  } catch {
    return <pre>{source}</pre>;
  }
  const Draw = DRAW[spec.type] ?? Bar;
  const width = Math.min(WIDEST, Math.max(room, 260, minWidth(spec)));
  return (
    <figure className="my-3 rounded border border-line bg-panel p-2 not-prose">
      {spec.title && <figcaption className="px-1 pb-1 text-xs font-medium text-fg">{spec.title}</figcaption>}
      <div ref={box} className="overflow-x-auto" tabIndex={room < width * 0.85 ? 0 : undefined}>
        <div style={{ minWidth: Math.round(width * 0.85) }}>
          <Width.Provider value={width}><Draw spec={spec} /></Width.Provider>
        </div>
      </div>
      {!["pie", "waterfall", "scatter"].includes(spec.type) && <Legend series={spec.type === "combo" ? spec.series.map((s, i) => ({ ...s, name: `${s.name}${[spec.unit, spec.unit2][i] ? ` (${[spec.unit, spec.unit2][i]})` : ""}, ${i ? "right" : "left"} scale` })) : spec.series} />}
    </figure>
  );
}
