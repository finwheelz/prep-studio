"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, RotateCcw, Target, Zap } from "lucide-react";
import { QUIZ, TOPICS, topicById } from "@/data/syllabus";
import { EXAMS, examById, examTopics } from "@/data/exams";
import { OA_SETS } from "@/data/oa";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { cn, dayKey } from "@/lib/utils";
import { band, dailySet, mastery, MASTERY_LABEL, sectionOf, SECTIONS, START_RATING, tagCounts, TAGS, type Mastery } from "@/lib/apti";
import { ICON } from "@/components/ui/bits";

const topicSection = (id: string) => sectionOf(topicById(id));
const hashDay = (d: string) => [...d].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

const LEVEL_STYLE: Record<Mastery, string> = {
  new: "border-line text-muted",
  learning: "border-danger/50 bg-danger/10",
  familiar: "border-warn/60 bg-warn/10",
  proficient: "border-accent/50 bg-accent/10",
  mastered: "border-accent bg-accent/25",
  rusty: "border-line-strong bg-inset text-muted line-through decoration-faint",
};

export function Apti() {
  const hydrated = useHydrated();
  const quiz = useStore((s) => s.quiz);
  const apti = useStore((s) => s.apti);
  const repeats = useStore((s) => s.repeats);
  const errors = useStore((s) => s.errors);
  const redeemed = useStore((s) => s.redeemed);
  const [exam, setExam] = useState<string>("");
  const today = dayKey();

  const aptTopics = useMemo(() => TOPICS.filter((t) => sectionOf(t)), []);
  const aptIds = useMemo(() => new Set(aptTopics.map((t) => t.id)), [aptTopics]);
  const aptItems = useMemo(() => QUIZ.filter((q) => aptIds.has(q.topic)), [aptIds]);

  const daily = useMemo(
    () => (hydrated ? dailySet({ items: QUIZ, topicSection, apti: apti ?? { rating: {}, n: {}, hist: [] }, quiz, repeats: repeats ?? {}, errors: errors ?? [], today, seed: hashDay(today) }) : []),
    // Fixed for the day once loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hydrated, today],
  );
  const dueNow = hydrated ? aptItems.filter((q) => repeats?.[q.id] && repeats[q.id].due <= today).length : 0;
  const queued = hydrated ? aptItems.filter((q) => repeats?.[q.id]).length : 0;
  const nRedeemed = hydrated ? Object.keys(redeemed ?? {}).filter((id) => aptIds.has(id.replace(/-q?\d+$/, "")) || aptItems.some((q) => q.id === id)).length : 0;
  const tags = hydrated ? tagCounts((errors ?? []).filter((e) => aptIds.has(e.topic))) : null;
  const tagTotal = tags ? Object.values(tags).reduce((a, b) => a + b, 0) : 0;
  const placed = hydrated && !!apti?.placed;

  const focus = exam ? new Map(examTopics(examById(exam)!).map(([t, w]) => [t, w])) : null;
  const modules = useMemo(() => {
    const out: { section: string; module: string; topics: typeof TOPICS }[] = [];
    for (const s of SECTIONS) {
      for (const t of aptTopics.filter((x) => sectionOf(x) === s.id)) {
        let m = out.find((x) => x.section === s.id && x.module === t.module);
        if (!m) out.push((m = { section: s.id, module: t.module, topics: [] }));
        m.topics.push(t);
      }
    }
    return out;
  }, [aptTopics]);
  const levels = useMemo(() => {
    const m: Record<string, ReturnType<typeof mastery>> = {};
    if (!hydrated) return m;
    for (const t of aptTopics) m[t.id] = mastery(aptItems.filter((q) => q.topic === t.id), quiz);
    return m;
  }, [hydrated, aptTopics, aptItems, quiz]);
  const levelCount = (l: Mastery) => Object.values(levels).filter((x) => x.level === l).length;

  return (
    <div className="max-w-[1200px] mx-auto p-4 space-y-4">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Aptitude for OAs, CAT and GMAT</h1>
        <span className="text-xs text-muted">{aptTopics.length} topics, {aptItems.length.toLocaleString("en-IN")} questions. Each answer shows the formula, the fastest method, and the mistake behind each wrong option.</span>
      </header>

      {hydrated && !placed && (
        <section className="pane p-4 flex flex-wrap items-center gap-3 border-accent/50">
          <Target {...ICON} size={20} className="text-accent" />
          <div className="min-w-0">
            <div className="font-medium">Find your level in 8 questions</div>
            <div className="text-xs text-muted">Quant, reasoning and DI at mixed difficulty. It sets your starting rating, so the daily set starts at the right level.</div>
          </div>
          <Link className="btn-accent ml-auto" href="/quiz/mix-apti-place">Start placement <ArrowRight {...ICON} /></Link>
        </section>
      )}

      <section className="grid gap-3 md:grid-cols-3">
        {SECTIONS.map((s) => {
          const r = apti?.rating?.[s.id];
          const hist = (apti?.hist ?? []).filter((h) => h.s === s.id).slice(0, 40).reverse();
          return (
            <div key={s.id} className="pane p-3">
              <div className="flex items-baseline gap-2">
                <span className="label">{s.label}</span>
                <span className="ml-auto text-2xs text-faint">{apti?.n?.[s.id] ?? 0} rated answers</span>
              </div>
              <div className="num text-3xl leading-10">{hydrated ? (r ?? "—") : "—"}</div>
              <div className="text-xs text-muted">{hydrated && r ? band(r) : `Starts at ${START_RATING} after your first answers`}</div>
              <Spark values={hist.map((h) => h.r)} />
              <div className="text-2xs text-faint mt-1">{s.blurb}</div>
            </div>
          );
        })}
      </section>

      <section className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <div className="pane">
          <div className="pane-head"><Zap {...ICON} /> Today&apos;s 10</div>
          <div className="p-3 text-sm space-y-2">
            <p className="text-muted leading-6">
              Seven at your level (about 75% expected), {Math.min(2, daily.filter((d) => d.why === "redeem").length)} you missed before, and one stretch. Sections rotate, weakest first, and no topic appears more than twice. The set stays the same until midnight.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {daily.map((d) => (
                <span key={d.q.id} className={cn("text-2xs px-1.5 py-0.5 rounded border", d.why === "redeem" ? "border-danger/50 text-danger" : d.why === "stretch" ? "border-warn/60 text-warn" : "border-line text-muted")} title={topicById(d.q.topic)?.title}>
                  {topicById(d.q.topic)?.title}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link className="btn-accent" href="/quiz/mix-apti-daily">Start today&apos;s 10</Link>
              <Link className="btn" href="/quiz/mix-apti-daily?timed=1">Timed</Link>
            </div>
          </div>
        </div>
        <div className="pane">
          <div className="pane-head"><RotateCcw {...ICON} /> Redemption queue</div>
          <div className="p-3 text-sm">
            <div className="grid grid-cols-3 gap-2 num">
              <div><div className="label">Due today</div><div className="text-2xl">{dueNow}</div></div>
              <div><div className="label">In queue</div><div className="text-2xl">{queued}</div></div>
              <div><div className="label">Redeemed</div><div className="text-2xl">{nRedeemed}</div></div>
            </div>
            <p className="text-xs text-muted mt-2 leading-5">Every miss comes back after 1, 3, 7 and 21 days. Beat the 21-day repeat and it is redeemed; miss any repeat and the cycle restarts.</p>
            {dueNow > 0 && <Link className="btn-accent mt-2" href="/quiz/mix-due">Clear today&apos;s repeats</Link>}
          </div>
        </div>
      </section>

      <section className="pane">
        <div className="pane-head">Why you miss (last 60 days)</div>
        {tagTotal === 0 ? (
          <p className="p-3 text-xs text-muted">No misses recorded yet. After a wrong answer, the quiz guesses the reason (time, trap, slip or concept) and you can correct it with one tap.</p>
        ) : (
          <div className="p-3 grid gap-2 md:grid-cols-5">
            {TAGS.map((t) => {
              const n = tags?.[t.id] ?? 0;
              return (
                <div key={t.id} className="text-sm">
                  <div className="flex items-baseline gap-2"><span className="font-medium">{t.label}</span><span className="ml-auto num text-muted">{n}</span></div>
                  <div className="h-1.5 rounded bg-inset mt-1"><div className="h-full rounded bg-danger/70" style={{ width: `${(n / tagTotal) * 100}%` }} /></div>
                  {n > 0 && n === Math.max(...Object.values(tags!)) && <p className="text-2xs text-muted mt-1.5 leading-4">{t.fix}</p>}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="pane">
        <div className="pane-head flex-wrap">
          <span>Mastery map</span>
          <span className="text-faint">{levelCount("mastered")} mastered · {levelCount("proficient")} proficient · {levelCount("familiar")} familiar · {levelCount("learning")} learning · {levelCount("rusty")} rusty</span>
          <label className="ml-auto flex items-center gap-1.5 text-xs">
            <span className="text-muted">Highlight for</span>
            <select className="h-7 rounded border border-line bg-bg px-1.5 text-xs" value={exam} onChange={(e) => setExam(e.target.value)}>
              <option value="">Everything</option>
              {EXAMS.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </label>
        </div>
        <div className="p-3 space-y-3">
          {SECTIONS.map((s) => (
            <div key={s.id}>
              <div className="label mb-1.5">{s.label}</div>
              <div className="space-y-1.5">
                {modules.filter((m) => m.section === s.id).map((m) => (
                  <div key={m.module} className="flex flex-wrap items-center gap-1.5">
                    <span className="text-2xs text-faint w-40 shrink-0">{m.module}</span>
                    {m.topics.map((t) => {
                      const l = levels[t.id]?.level ?? "new";
                      const w = focus?.get(t.id);
                      return (
                        <Link
                          key={t.id}
                          href={`/learn/${t.id}`}
                          title={`${MASTERY_LABEL[l]}${levels[t.id]?.attempts ? `: ${Math.round(levels[t.id].acc * 100)}% over ${levels[t.id].attempts} answers` : ""}`}
                          className={cn("text-xs px-2 py-1 rounded border hover:border-fg", LEVEL_STYLE[l], focus && !w && "opacity-30", w === 3 && "ring-1 ring-fg")}
                        >
                          {t.title}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className="text-2xs text-faint">Learning: under 50% or fewer than 4 answers. Familiar: 50%+. Proficient: 75%+ across 6 different questions. Mastered: 85%+ across 10, including a hard one. Rusty: proficient or better, untouched for 21 days.{focus && " With an exam selected, a ring marks its core topics and faded topics are not in its syllabus."}</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight mb-2">Know the test</h2>
        <div className="grid gap-2 md:grid-cols-3">
          {EXAMS.map((e) => {
            const f = examTopics(e);
            const ready = hydrated && f.length ? Math.round((f.reduce((a, [t, w]) => a + w * Math.min(1, (levels[t]?.acc ?? 0) * Math.min(1, (levels[t]?.distinct ?? 0) / 6)), 0) / f.reduce((a, [, w]) => a + w, 0)) * 100) : 0;
            return (
              <Link key={e.id} href={`/apti/exams/${e.id}`} className="pane p-3 hover:border-line-strong block">
                <div className="flex items-baseline gap-2">
                  <span className="font-medium">{e.name}</span>
                  <span className="ml-auto text-2xs text-faint">{e.kind}</span>
                </div>
                <p className="text-xs text-muted mt-1 leading-5 line-clamp-3">{e.summary}</p>
                <div className="flex items-center gap-2 mt-2 text-2xs">
                  <span className="text-faint">Readiness</span>
                  <div className="h-1.5 flex-1 rounded bg-inset"><div className="h-full rounded bg-accent" style={{ width: `${ready}%` }} /></div>
                  <span className="num text-muted">{ready}</span>
                </div>
              </Link>
            );
          })}
        </div>
        <p className="text-2xs text-faint mt-2">Readiness weights each test&apos;s core topics by your accuracy and how many different questions you have got right (6 per topic counts as full). It is a practice signal, not a prediction of your score.</p>
      </section>

      <section className="pane">
        <div className="pane-head">Timed mocks</div>
        <div className="divide-y divide-line">
          {OA_SETS.filter((o) => o.id.startsWith("oa-") && (o.id.includes("cat") || o.id.includes("gmat") || o.id.includes("elitmus") || o.id.includes("amcat") || o.id.includes("tcs") || o.id.includes("mental") || o.id.includes("checkpoint") || o.id === "oa-aptitude-full")).map((o) => (
            <Link key={o.id} href={`/drill/oa/${o.id}`} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-inset">
              <span className="font-medium">{o.title}</span>
              <span className="text-xs text-muted truncate">{o.mirrors}</span>
              <span className="ml-auto num text-xs text-muted whitespace-nowrap">{o.sections ? o.sections.reduce((a, x) => a + x.minutes, 0) : o.minutes} min</span>
              <ArrowRight {...ICON} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return <div className="h-8" />;
  const lo = Math.min(...values) - 10, hi = Math.max(...values) + 10;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${30 - ((v - lo) / (hi - lo)) * 28}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" className="w-full h-8 mt-1" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="text-accent" />
    </svg>
  );
}
