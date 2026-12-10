"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { examById, examTopics } from "@/data/exams";
import { OA_SETS } from "@/data/oa";
import { QUIZ, topicById } from "@/data/syllabus";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { mastery, MASTERY_LABEL } from "@/lib/apti";
import { cn } from "@/lib/utils";
import { ICON } from "@/components/ui/bits";

const WEIGHT = ["", "Occasional", "Regular", "Core"];

export function ExamPage({ id }: { id: string }) {
  const e = examById(id)!;
  const hydrated = useHydrated();
  const quiz = useStore((s) => s.quiz);
  const topics = examTopics(e);
  const mocks = (e.mocks ?? []).map((m) => OA_SETS.find((o) => o.id === m)).filter(Boolean);

  return (
    <div className="max-w-[960px] mx-auto p-4 space-y-4">
      <Link href="/apti" className="text-xs text-muted hover:text-fg inline-flex items-center gap-1"><ArrowLeft {...ICON} size={12} /> Aptitude</Link>
      <header>
        <div className="flex flex-wrap items-baseline gap-2">
          <h1 className="text-xl font-semibold tracking-tight">{e.name}</h1>
          <span className="text-xs text-muted">{e.kind}</span>
          <span className={cn("text-2xs px-1.5 py-0.5 rounded border ml-auto", e.confidence === "Official" ? "border-accent/60 text-accent" : e.confidence === "Medium" ? "border-line text-muted" : "border-warn/60 text-warn")} title="How sure the pattern is: Official = from the test body; Medium = prep sites agree; Low = candidate reports that disagree">
            Pattern confidence: {e.confidence}
          </span>
        </div>
        <p className="text-sm text-muted mt-1 leading-6">{e.summary}</p>
      </header>

      <section className="pane overflow-x-auto">
        <div className="pane-head">Pattern</div>
        <table className="dt">
          <thead><tr><th>Section</th><th>Questions</th><th>Minutes</th><th>Marking</th></tr></thead>
          <tbody>
            {e.sections.map((s) => (
              <tr key={s.name}><td>{s.name}</td><td className="num">{s.questions}</td><td className="num">{s.minutes}</td><td>{s.marking}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="pane">
          <div className="pane-head">Rules that change your strategy</div>
          <ul className="p-3 text-sm space-y-1.5 list-disc pl-7 leading-6">{e.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
        <div className="pane">
          <div className="pane-head">How to play it</div>
          <ul className="p-3 text-sm space-y-1.5 list-disc pl-7 leading-6">{e.strategy.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </section>

      <section className="pane">
        <div className="pane-head">
          <span>What it tests, and where you stand</span>
          <Link className="btn-accent ml-auto" href={`/quiz/mix-exam-${e.id}`}>Drill 20 in this pattern <ArrowRight {...ICON} /></Link>
        </div>
        <table className="dt">
          <thead><tr><th>Topic</th><th>Weight</th><th>Your level</th><th className="text-right">Questions</th></tr></thead>
          <tbody>
            {topics.map(([t, w]) => {
              const items = QUIZ.filter((q) => q.topic === t);
              const m = hydrated ? mastery(items, quiz) : null;
              return (
                <tr key={t}>
                  <td><Link className="hover:underline" href={`/learn/${t}`}>{topicById(t)?.title}</Link></td>
                  <td className={cn(w === 3 && "font-medium")}>{WEIGHT[w]}</td>
                  <td className="text-muted">{m ? `${MASTERY_LABEL[m.level]}${m.attempts ? ` (${Math.round(m.acc * 100)}%)` : ""}` : ""}</td>
                  <td className="num text-right">{items.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {mocks.length > 0 && (
        <section className="pane">
          <div className="pane-head">Timed mocks in this pattern</div>
          <div className="divide-y divide-line">
            {mocks.map((o) => (
              <Link key={o!.id} href={`/drill/oa/${o!.id}`} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-inset">
                <span className="font-medium">{o!.title}</span>
                <span className="ml-auto num text-xs text-muted">{o!.sections ? o!.sections.reduce((a, x) => a + x.minutes, 0) : o!.minutes} min</span>
                <ArrowRight {...ICON} />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="pane">
        <div className="pane-head">Sources</div>
        <ul className="p-3 text-sm space-y-1">
          {e.sources.map((s) => (
            <li key={s.url}><a className="inline-flex items-center gap-1 hover:underline" href={s.url} target="_blank" rel="noreferrer">{s.label} <ExternalLink {...ICON} size={12} /></a></li>
          ))}
        </ul>
        <p className="px-3 pb-3 text-2xs text-faint">Patterns were gathered in December 2026 from the test bodies where they publish one, and otherwise from prep sites and candidate reports. Drives differ; check your invite.</p>
      </section>
    </div>
  );
}
