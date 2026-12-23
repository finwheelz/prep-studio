"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Flag, Loader2, Maximize, X } from "lucide-react";
import type { CodeProblem, OaItem, OaResult } from "@/lib/types";
import { QUIZ, topicById } from "@/data/syllabus";
import { oaSetById } from "@/data/oa";
import { problemById } from "@/data/problems";
import { datasetById } from "@/data/datasets";
import { useStore } from "@/lib/store";
import { testSql, warmSql } from "@/lib/sql-engine";
import { testPython } from "@/lib/py-engine";
import { cn, fmtClock, optionOrder, shuffled } from "@/lib/utils";
import { SESSION_KEY, addSpent, clockAt, gradeItem, lengths, netMarks, paceOf, readSession, usedPerSection, type OaSession } from "@/lib/oa-engine";
import { benchmark, inferTag, itemRating, sectionOf } from "@/lib/apti";
import { ICON } from "@/components/ui/bits";
import { Md } from "@/components/ui/Md";
import { SchemaViewer } from "@/components/studio/ProblemPanel";

const Editor = dynamic(() => import("@/components/studio/Editor"), { ssr: false });

type Q = ({ kind: "item"; item: OaItem; order: number[] } | { kind: "code"; problem: CodeProblem }) & { sec: number };
const BANK = new Map(QUIZ.map((q) => [q.id, q]));
const PARA = "[&_p]:mb-0";
type Phase = "lobby" | "live" | "grading" | "review";

/** Questions that share a stimulus stay together, in their written order. Everything else is shuffled. */
function shuffleBySet(items: OaItem[], seed: number): OaItem[] {
  const groups = new Map<string, OaItem[]>();
  for (const it of items) { const k = it.set ? `set:${it.set}` : it.id; groups.set(k, [...(groups.get(k) ?? []), it]); }
  return shuffled([...groups.values()], seed).flat();
}

const load = (setId: string) => { try { return readSession(localStorage.getItem(SESSION_KEY), setId); } catch { return null; } };
const save = (s: OaSession | null) => { try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); } catch { /* storage unavailable: a refresh will lose this attempt */ } };

export function OaRoom({ setId }: { setId: string }) {
  const set = oaSetById(setId)!;
  const addOaResult = useStore((s) => s.addOaResult);
  const recordSubmit = useStore((s) => s.recordSubmit);
  const answerQuiz = useStore((s) => s.answerQuiz);
  const rateApti = useStore((s) => s.rateApti);
  const sections = set.sections;
  const len = useMemo(() => lengths(set.minutes, sections), [set, sections]);
  const [ses, setSes] = useState<OaSession | null>(null);
  const [saved, setSaved] = useState<OaSession | null>(null);
  const [now, setNow] = useState(0);
  const [endedAt, setEndedAt] = useState(0);
  const [bySection, setBySection] = useState<NonNullable<OaResult["bySection"]>>([]);
  const [phase, setPhase] = useState<Phase>("lobby");
  const [seed, setSeed] = useState(1);
  const [marks, setMarks] = useState<boolean[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const cur = ses?.cur ?? 0;
  const ans = useMemo(() => ses?.ans ?? {}, [ses]);
  const code = useMemo(() => ses?.code ?? {}, [ses]);
  const flags = useMemo(() => new Set(ses?.flags ?? []), [ses]);
  const blur = ses?.blur ?? 0;
  const clock = ses && phase === "live" ? clockAt(ses.opened, len, now) : null;
  const sec = clock?.sec ?? (ses ? ses.opened.length - 1 : 0);
  const patch = (p: Partial<OaSession> | ((s: OaSession) => Partial<OaSession>)) => setSes((s) => (s ? { ...s, ...(typeof p === "function" ? p(s) : p) } : s));

  // An unfinished attempt survives a refresh; its clock keeps running.
  useEffect(() => setSaved(load(setId)), [setId]);
  useEffect(() => { if (phase === "live" && ses) save(ses); }, [ses, phase]);

  // Question and option order is reshuffled on every attempt. In a sectional mock, questions are grouped by section.
  const qs = useMemo<Q[]>(() => {
    const items = shuffleBySet(set.items, seed).sort((a, b) => (a.sec ?? 0) - (b.sec ?? 0)).map<Q>((item, i) => ({
      kind: "item",
      item,
      order: item.options ? optionOrder(item.options, seed + i + 1, item.keepOrder) : [],
      sec: sections ? item.sec ?? 0 : 0,
    }));
    const coding = set.codingIds.map<Q>((id) => ({ kind: "code", problem: problemById(id) as CodeProblem, sec: sections ? sections.length - 1 : 0 }));
    return [...items, ...coding].sort((a, b) => a.sec - b.sec);
  }, [set, seed, sections]);
  const inSec = (i: number) => !sections || qs[i]?.sec === sec;
  const secIdx = qs.map((_, i) => i).filter(inSec);
  const qid = (q: Q) => (q.kind === "item" ? q.item.id : q.problem.id);
  const answered = (q: Q) => (q.kind === "item" ? ans[q.item.id] !== undefined && ans[q.item.id] !== "" : (code[q.problem.id] ?? "") !== "" && code[q.problem.id] !== q.problem.starter);

  /** Open question i, closing the time on the current one. */
  const goTo = (i: number) => {
    const t = Date.now();
    setSes((s) => {
      if (!s || i === s.cur) return s;
      const c = clockAt(s.opened, len, t);
      return { ...s, cur: i, since: t, spent: addSpent(s, s.ids[s.cur], t, t + c.leftMs) };
    });
  };

  const enter = async (s: OaSession) => {
    setSeed(s.seed);
    setSes(s);
    setNow(Date.now());
    setSaved(null);
    done.current = false;
    setPhase("live");
    if (set.codingIds.some((id) => problemById(id)?.kind === "sql")) warmSql();
    try {
      await rootRef.current?.requestFullscreen?.();
    } catch {
      /* fullscreen can be refused; the room still works */
    }
  };
  const start = () => {
    const t = Date.now();
    // ids are filled in by the effect below once the new order is known.
    void enter({ v: 1, setId: set.id, seed: t % 2147483647, ids: [], opened: [t], cur: 0, ans: {}, code: {}, flags: [], blur: 0, spent: {}, since: t });
  };
  useEffect(() => {
    if (phase !== "live" || !ses || seed !== ses.seed) return;
    const ids = qs.map(qid);
    if (!ses.ids.length) patch({ ids });
    // The bank changed since this attempt was saved: the paper is no longer the same one.
    else if (ses.ids.join() !== ids.join()) { save(null); setSes(null); setPhase("lobby"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, ses, seed, qs]);

  const done = useRef(false);
  const finish = useCallback(async () => {
    if (done.current || !ses) return; // the clock and the button can both fire
    done.current = true;
    const t = Date.now();
    const c = clockAt(ses.opened, len, t);
    const end = c.over ? c.opened[c.opened.length - 1] + len[c.sec] : t;
    const spent = addSpent(ses, ses.ids[ses.cur], t, end);
    const final = { ...ses, opened: c.opened, spent };
    setSes(final);
    setEndedAt(end);
    save(null);
    setPhase("grading");
    const out: boolean[] = [];
    for (const q of qs) {
      if (q.kind === "item") {
        const ok = gradeItem(q.item, ans[q.item.id]);
        out.push(ok);
        // Items drawn from the quiz bank feed the error log and the 1/3/7-day repeats.
        const b = BANK.get(q.item.id);
        const secs = Math.round((spent[q.item.id] ?? 0) / 1000);
        const v = ans[q.item.id];
        const blank = v === undefined || v === "";
        // A question that was never opened says nothing about what you know, so it is not recorded.
        if (b && !(blank && secs < 1)) {
          const given = blank ? "" : q.item.options ? q.item.options[Number(v)] ?? String(v) : String(v);
          answerQuiz(b.id, ok, { topic: b.topic, given, from: "oa", secs, ...(ok ? {} : { tag: blank ? "time" as const : inferTag(b, b.options ? Number(v) : v, secs, false) }) });
          const area = sectionOf(topicById(b.topic));
          if (area && !blank) rateApti(area, itemRating(b), ok, secs, benchmark(b));
        }
      }
      else {
        const src = code[q.problem.id] ?? q.problem.starter;
        const res = q.problem.kind === "sql" ? await testSql(q.problem, src) : await testPython(q.problem, src);
        const pass = res.length > 0 && res.every((r) => r.pass);
        out.push(pass);
        if (src !== q.problem.starter) recordSubmit(q.problem.id, pass);
      }
    }
    const byTopic: OaResult["byTopic"] = {};
    qs.forEach((q, i) => {
      const topic = q.kind === "item" ? q.item.topic : q.problem.kind === "sql" ? "SQL coding" : "Python coding";
      const t = (byTopic[topic] ??= { right: 0, total: 0 });
      t.total++;
      if (out[i]) t.right++;
    });
    const secs = sections
      ? sections.map((x, k) => {
          const idx = qs.map((_, i) => i).filter((i) => qs[i].sec === k);
          const right = idx.filter((i) => out[i]).length;
          return { title: x.title, right, total: idx.length, cutoffPct: x.cutoffPct, cleared: idx.length > 0 && (right / idx.length) * 100 >= x.cutoffPct };
        })
      : undefined;
    setBySection(secs ?? []);
    setMarks(out);
    const used = usedPerSection(final.opened, len, end).reduce((a, b) => a + b, 0);
    addOaResult({ setId: set.id, at: Date.now(), score: out.filter(Boolean).length, total: out.length, secUsed: used, byTopic, ...(secs ? { bySection: secs } : {}) });
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    setPhase("review");
  }, [qs, ans, code, set, ses, len, addOaResult, recordSubmit, answerQuiz, rateApti, sections]);

  /** Close the current section (it locks) and open the next, or finish after the last. */
  const nextSection = () => {
    const t = Date.now();
    if (!ses) return;
    const c = clockAt(ses.opened, len, t);
    if (c.over || c.sec + 1 >= len.length) { void finish(); return; }
    const first = qs.findIndex((x) => x.sec === c.sec + 1);
    patch({ opened: [...c.opened, t], spent: addSpent(ses, ses.ids[ses.cur], t, t + c.leftMs), cur: Math.max(0, first), since: t });
    setNow(t);
  };

  // The display ticks; the time itself comes from the wall clock, so sleep and throttling cannot stretch it.
  const finishRef = useRef(finish);
  finishRef.current = finish;
  useEffect(() => {
    if (phase !== "live") return;
    const tick = () => setNow(Date.now());
    const h = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(h); document.removeEventListener("visibilitychange", tick); };
  }, [phase]);
  // A section that ran out locks and the next one opens; after the last one the paper submits itself.
  useEffect(() => {
    if (phase !== "live" || !ses || !now || ses.ids.join() !== qs.map(qid).join()) return;
    const c = clockAt(ses.opened, len, now);
    if (c.over) { void finishRef.current(); return; }
    if (c.opened.length > ses.opened.length) {
      const at = c.opened[c.opened.length - 1];
      setSes({ ...ses, opened: c.opened, spent: addSpent(ses, ses.ids[ses.cur], now, ses.opened[ses.opened.length - 1] + len[ses.opened.length - 1]), cur: Math.max(0, qs.findIndex((x) => x.sec === c.sec)), since: at });
    }
  }, [now, phase, ses, len, qs]);
  // Count how often the candidate leaves the tab, as a proctored OA would.
  useEffect(() => {
    if (phase !== "live") return;
    const on = () => { if (document.hidden) patch((s) => ({ blur: s.blur + 1 })); };
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, [phase]);
  // Arrow-key navigation when not typing.
  useEffect(() => {
    if (phase !== "live") return;
    const on = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, .cm-editor")) return;
      const lo = secIdx[0] ?? 0;
      const hi = secIdx[secIdx.length - 1] ?? qs.length - 1;
      if (e.key === "ArrowRight") goTo(Math.min(hi, cur + 1));
      if (e.key === "ArrowLeft") goTo(Math.max(lo, cur - 1));
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, qs.length, secIdx, cur]);

  const q = qs[cur];
  const nAnswered = qs.filter(answered).length;

  // ───────── Lobby ─────────
  if (phase === "lobby")
    return (
      <div ref={rootRef} className="h-full bg-bg flex items-center justify-center p-4">
        <div className="pane w-full max-w-lg">
          <div className="pane-head">Assessment room</div>
          <div className="p-4 space-y-3">
            <h1 className="text-lg font-semibold tracking-tight">{set.title}</h1>
            <p className="text-sm text-muted">{set.mirrors}.</p>
            <dl className="grid grid-cols-3 pane text-xs">
              <div className="p-2.5 border-r border-line"><dt className="label">Time</dt><dd className="num text-lg">{sections ? sections.reduce((a, x) => a + x.minutes, 0) : set.minutes} min</dd></div>
              <div className="p-2.5 border-r border-line"><dt className="label">Questions</dt><dd className="num text-lg">{set.items.length}</dd></div>
              <div className="p-2.5"><dt className="label">Coding</dt><dd className="num text-lg">{set.codingIds.length}</dd></div>
            </dl>
            <ul className="text-sm space-y-1 text-muted list-disc pl-5">
              {sections ? (
                <li>Opens full screen. {sections.length} sections, each with its own clock and cutoff: {sections.map((x) => `${x.title} ${x.minutes} min, ${x.cutoffPct}%`).join("; ")}. A finished or timed-out section locks. You clear the mock only if you clear every section.</li>
              ) : (
                <li>Opens full screen. One countdown for the whole paper; it submits itself at zero.</li>
              )}
              <li>Questions and options are shuffled on every attempt.</li>
              <li>No feedback until you submit. Coding answers are run against hidden tests at the end.</li>
              <li>Leaving the tab is counted and shown in your result. The clock keeps running if you refresh, close the tab or let the laptop sleep.</li>
            </ul>
            {saved && (
              <div className="rounded border border-warn/50 p-2.5 text-sm">
                {clockAt(saved.opened, len, Date.now()).over ? "Time ran out on your unfinished attempt. You can still have it marked." : `You have an unfinished attempt with ${Object.keys(saved.ans).length} answered. Its clock is still running.`}
                <div className="flex gap-2 mt-2">
                  <button className="btn-accent h-8 px-3" onClick={() => void enter(saved)}>{clockAt(saved.opened, len, Date.now()).over ? "Mark it" : "Resume"}</button>
                  <button className="btn h-8 px-3" onClick={() => { save(null); setSaved(null); }}>Discard</button>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 pt-1">
              <button className={cn("h-8 px-3", saved ? "btn" : "btn-accent")} onClick={start}><Maximize {...ICON} /> {saved ? "Start a new attempt" : "Start assessment"}</button>
              <Link href="/drill" className="btn h-8 px-3">Back</Link>
            </div>
          </div>
        </div>
      </div>
    );

  // ───────── Review ─────────
  if (phase === "review" || phase === "grading") {
    const score = marks.filter(Boolean).length;
    const topics: Record<string, { right: number; total: number }> = {};
    qs.forEach((x, i) => {
      const t = x.kind === "item" ? x.item.topic : x.problem.kind === "sql" ? "SQL coding" : "Python coding";
      (topics[t] ??= { right: 0, total: 0 }).total++;
      if (marks[i]) topics[t].right++;
    });
    return (
      <div ref={rootRef} className="h-full bg-bg overflow-auto">
        {phase === "grading" ? (
          <div className="h-full flex items-center justify-center text-sm text-muted gap-2"><Loader2 {...ICON} className="animate-spin" /> Grading, running hidden tests…</div>
        ) : (
          <div className="max-w-3xl mx-auto p-4 space-y-3">
            <div className="pane">
              <div className="pane-head">Result · {set.title}</div>
              <div className="grid grid-cols-3">
                <div className="p-3 border-r border-line"><div className="label">Score</div><div className="num text-2xl">{score}<span className="text-muted text-base">/{qs.length}</span></div></div>
                <div className="p-3 border-r border-line"><div className="label">Time used</div><div className="num text-2xl">{fmtClock(ses ? usedPerSection(ses.opened, len, endedAt).reduce((a, b) => a + b, 0) : 0)}</div></div>
                <div className="p-3"><div className="label">Left the tab</div><div className={cn("num text-2xl", blur > 0 && "text-warn")}>{blur}×</div></div>
              </div>
              {set.marking && (() => {
                const m = set.marking;
                const { net, max, attempted, blank, wrongMcq, accuracy } = netMarks(qs.flatMap((x, i) => (x.kind === "item" ? [{ mcq: !!x.item.options, blank: ans[x.item.id] === undefined || ans[x.item.id] === "", ok: !!marks[i] }] : [])), m);
                return (
                  <div className="border-t border-line p-3 text-sm">
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span><span className="label mr-2">Marks</span><span className="num text-xl">{net}</span><span className="text-muted"> / {max}</span></span>
                      <span className="text-muted">{attempted} attempted, {blank} left blank, {wrongMcq} wrong MCQs cost {wrongMcq * m.wrong}</span>
                      <span className="text-muted">Accuracy on attempts: <span className="num">{accuracy}%</span></span>
                    </div>
                    <p className="text-2xs text-faint mt-1">{m.note}</p>
                  </div>
                );
              })()}
            </div>
            {bySection.length > 0 && (
              <div className="pane">
                <div className="pane-head">Sections<span className={cn("ml-auto", bySection.every((x) => x.cleared) ? "text-accent" : "text-danger")}>{bySection.every((x) => x.cleared) ? "Cleared every cutoff" : "Did not clear every cutoff"}</span></div>
                <table className="dt">
                  <thead><tr><th>Section</th><th className="text-right">Right</th><th className="text-right">Score</th><th className="text-right">Cutoff</th><th className="text-right">Result</th></tr></thead>
                  <tbody>
                    {bySection.map((x) => (
                      <tr key={x.title}>
                        <td>{x.title}</td>
                        <td className="num text-right">{x.right}/{x.total}</td>
                        <td className="num text-right">{x.total ? Math.round((x.right / x.total) * 100) : 0}%</td>
                        <td className="num text-right">{x.cutoffPct}%</td>
                        <td className={cn("text-right", x.cleared ? "text-accent" : "text-danger")}>{x.cleared ? "cleared" : "below cutoff"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="pane">
              <div className="pane-head">Accuracy by topic</div>
              <table className="dt">
                <thead><tr><th>Topic</th><th className="text-right">Right</th><th className="w-1/2" /><th className="text-right">Accuracy</th></tr></thead>
                <tbody>
                  {Object.entries(topics).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total).map(([t, v]) => (
                    <tr key={t}>
                      <td>{t}</td>
                      <td className="num text-right">{v.right}/{v.total}</td>
                      <td><div className="h-1.5 rounded-sm bg-inset"><div className="h-full rounded-sm bg-fg/70" style={{ width: `${(v.right / v.total) * 100}%` }} /></div></td>
                      <td className="num text-right">{Math.round((v.right / v.total) * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(() => {
              const rows = qs.flatMap((x, i) => (x.kind === "item" ? [paceOf(!!marks[i], ans[x.item.id] === undefined || ans[x.item.id] === "", (ses?.spent[x.item.id] ?? 0) / 1000, x.item.secs ?? 90)] : []));
              const n = (k: string) => rows.filter((r) => r === k).length;
              const easy = qs.filter((x) => x.kind === "item" && (ans[x.item.id] === undefined || ans[x.item.id] === "") && BANK.get(x.item.id)?.d === 1).length;
              return (
                <div className="pane">
                  <div className="pane-head">Where the time went</div>
                  <ul className="p-3 text-sm space-y-1 list-disc pl-7">
                    <li><span className="num">{n("slow")}</span> right but slow (over 1.5× the target time)</li>
                    <li><span className="num">{n("rushed")}</span> wrong and rushed (under 40% of the target time)</li>
                    <li><span className="num">{n("wrong")}</span> wrong after a proper try</li>
                    <li><span className="num">{n("blank")}</span> left blank{easy > 0 && <>, <span className="num">{easy}</span> of them rated easy</>}</li>
                  </ul>
                </div>
              );
            })()}
            <div className="pane divide-y divide-line">
              <div className="pane-head">Review</div>
              {qs.map((x, i) => (
                <div key={qid(x)} className="p-3 text-sm">
                  <div className="flex gap-2">
                    {marks[i] ? <Check {...ICON} size={15} className="text-accent mt-0.5 shrink-0" aria-label="Correct" /> : <X {...ICON} size={15} className="text-danger mt-0.5 shrink-0" aria-label="Incorrect" />}
                    <div className="min-w-0">
                      {x.kind === "item" ? (
                        <>
                          {x.item.stim && (qs[i - 1]?.kind !== "item" || (qs[i - 1] as { item: OaItem }).item.stim?.id !== x.item.stim.id) && (
                            <details className="mb-2 rounded border border-line p-2"><summary className="cursor-pointer text-xs text-muted">{x.item.stim.title}</summary><Md source={x.item.stim.body} className="mt-2" /></details>
                          )}
                          <Md source={x.item.prompt} className={PARA} />
                          <div className="text-xs text-muted mt-1 flex flex-wrap gap-x-3 gap-y-1">
                            <span>Your answer: {ans[x.item.id] === undefined || ans[x.item.id] === "" ? "blank" : <Md source={x.item.options ? x.item.options[Number(ans[x.item.id])] : String(ans[x.item.id])} className={cn(PARA, "inline [&_p]:inline text-fg")} />}</span>
                            {!marks[i] && <span>Correct: <Md source={x.item.options ? x.item.options[x.item.answer] : String(x.item.answer)} className={cn(PARA, "inline [&_p]:inline text-fg")} /></span>}
                            <span className="num">{fmtClock(Math.round((ses?.spent[x.item.id] ?? 0) / 1000))} of {fmtClock(x.item.secs ?? 90)} target</span>
                          </div>
                          <Md source={x.item.explain} className="mt-1 text-xs text-muted [&_p]:mb-1" />
                        </>
                      ) : (
                        <>
                          <div>{x.problem.title}</div>
                          <div className="text-xs text-muted mt-1">{marks[i] ? "All hidden tests passed." : "Did not pass all tests."} <Link className="underline underline-offset-2 text-fg" href={`/p/${x.problem.id}`}>Open in the studio</Link></div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pb-6">
              <button className="btn" onClick={() => { setSes(null); setMarks([]); setPhase("lobby"); }}>Retake (reshuffled)</button>
              <Link href="/drill" className="btn-accent">Back to drill</Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ───────── Live ─────────
  const leftSec = Math.ceil((clock?.leftMs ?? 0) / 1000);
  const low = leftSec <= 120;
  return (
    <div ref={rootRef} className="h-full bg-bg flex flex-col">
      <header className="h-11 shrink-0 border-b border-line bg-panel flex items-center gap-3 px-3">
        <span className="text-sm font-medium truncate">{set.title}</span>
        {sections && <span className="text-xs whitespace-nowrap">Section {sec + 1}/{sections.length}: {sections[sec].title} · cutoff {sections[sec].cutoffPct}%</span>}
        <span className="text-xs text-muted num whitespace-nowrap">{nAnswered}/{qs.length} answered</span>
        <span className={cn("ml-auto num text-base tabular-nums px-2 h-7 inline-flex items-center rounded border", low ? "border-danger/50 text-danger" : "border-line text-fg")} role="timer" aria-label="Time remaining">{fmtClock(leftSec)}</span>
        {sections && sec + 1 < sections.length ? (
          <button className="btn-accent" onClick={() => { if (window.confirm("Close this section? You cannot come back to it.")) nextSection(); }}>Next section</button>
        ) : (
          <button className="btn-accent" onClick={() => { if (window.confirm(`Submit now? ${qs.length - nAnswered} unanswered.`)) void finish(); }}>Submit</button>
        )}
      </header>
      <div className="flex-1 min-h-0 flex">
        <nav className="w-44 shrink-0 border-r border-line bg-panel p-2 overflow-auto max-sm:hidden" aria-label="Questions">
          <div className="label mb-1.5">Questions</div>
          <div className="grid grid-cols-5 gap-1">
            {qs.map((x, i) => !inSec(i) ? null : (
              <button key={qid(x)} onClick={() => goTo(i)} aria-current={i === cur} aria-label={`Question ${i + 1}${answered(x) ? ", answered" : ""}${flags.has(qid(x)) ? ", flagged" : ""}`}
                className={cn("relative h-7 rounded border text-xs num", i === cur ? "border-fg text-fg" : "border-line text-muted", answered(x) && "bg-inset text-fg")}>
                {i + 1}
                {flags.has(qid(x)) && <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-warn" />}
              </button>
            ))}
          </div>
          <div className="mt-3 space-y-1 text-2xs text-faint">
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-line bg-inset" /> answered</div>
            <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-warn" /> flagged for review</div>
          </div>
        </nav>
        <section aria-label="Current question" className="flex-1 min-w-0 flex flex-col">
          <details className="sm:hidden shrink-0 border-b border-line bg-panel px-3 py-1.5">
            <summary className="text-xs text-muted cursor-pointer py-1">All questions</summary>
            <div className="grid grid-cols-8 gap-1 py-1.5">
              {secIdx.map((i) => (
                <button key={i} onClick={() => goTo(i)} aria-label={`Go to question ${i + 1}`} className={cn("h-9 rounded border text-xs num", i === cur ? "border-fg text-fg" : "border-line text-muted", answered(qs[i]) && "bg-inset text-fg", flags.has(qid(qs[i])) && "border-warn")}>{i + 1}</button>
              ))}
            </div>
          </details>
          <div className="flex-1 min-h-0 overflow-auto">
            {q.kind === "item" ? (
              <div className="max-w-2xl mx-auto p-6">
                <div className="flex items-center gap-2 text-xs text-muted mb-3"><span className="num">Question {cur + 1} of {qs.length}</span><span>· {q.item.topic}</span></div>
                {q.item.stim && <div className="mb-4 rounded border border-line bg-inset/40 p-3"><div className="label mb-1.5">{q.item.stim.title}</div><Md source={q.item.stim.body} /></div>}
                <Md source={q.item.prompt} className="[&_p]:text-base [&_p]:leading-7 [&_p]:mb-0" />
                {q.item.options ? (
                  <div className="mt-4 grid gap-1.5" role="radiogroup" aria-label="Options">
                    {q.order.map((k) => (
                      <label key={k} className={cn("flex items-start gap-2.5 px-3 py-2 rounded border text-sm cursor-pointer", ans[q.item.id] === k ? "border-fg bg-inset" : "border-line hover:border-line-strong")}>
                        <input type="radio" name={q.item.id} className="mt-1 accent-[rgb(var(--fg))]" checked={ans[q.item.id] === k} onChange={() => patch((s) => ({ ans: { ...s.ans, [q.item.id]: k } }))} />
                        <Md source={q.item.options![k]} className={cn(PARA, "min-w-0")} />
                      </label>
                    ))}
                  </div>
                ) : (
                  <input autoFocus key={q.item.id} inputMode="decimal" value={ans[q.item.id] ?? ""} onChange={(e) => patch((s) => ({ ans: { ...s.ans, [q.item.id]: e.target.value } }))} placeholder="Numeric answer" aria-label="Numeric answer"
                    className="mt-4 h-9 w-56 rounded border border-line bg-panel px-3 text-sm num outline-none focus:border-fg" />
                )}
              </div>
            ) : (
              <div className="h-full grid grid-cols-1 lg:grid-cols-2">
                <div className="overflow-auto p-4 lg:border-r border-line">
                  <div className="text-xs text-muted num mb-2">Question {cur + 1} of {qs.length} · {q.problem.kind === "sql" ? "SQL · PostgreSQL" : "Python 3.12"}</div>
                  <h2 className="text-base font-semibold mb-2">{q.problem.title}</h2>
                  <Md source={q.problem.statement} />
                  {q.problem.kind === "sql" && <div className="mt-3"><SchemaViewer dataset={datasetById(q.problem.datasetId)} /></div>}
                </div>
                <div className="min-h-64 bg-panel">
                  <Editor key={q.problem.id} language={q.problem.kind} value={code[q.problem.id] ?? q.problem.starter} onChange={(v) => patch((s) => ({ code: { ...s.code, [q.problem.id]: v } }))} />
                </div>
              </div>
            )}
          </div>
          <footer className="h-11 shrink-0 border-t border-line bg-panel flex items-center gap-2 px-3">
            <button className="btn" onClick={() => goTo(cur - 1)} disabled={cur <= (secIdx[0] ?? 0)}>Previous</button>
            <button className="btn" onClick={() => goTo(cur + 1)} disabled={cur >= (secIdx[secIdx.length - 1] ?? qs.length - 1)}>Next</button>
            <button className={cn("btn", flags.has(qid(q)) && "border-warn text-warn")} onClick={() => patch((s) => ({ flags: s.flags.includes(qid(q)) ? s.flags.filter((f) => f !== qid(q)) : [...s.flags, qid(q)] }))}><Flag {...ICON} /> {flags.has(qid(q)) ? "Flagged" : "Flag"}</button>
            {blur > 0 && <span className="ml-auto text-xs text-warn num">Left the tab {blur}×</span>}
          </footer>
        </section>
      </div>
    </div>
  );
}
