"use client";

import { useState } from "react";
import { Eye, MessageCircleQuestion } from "lucide-react";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { ICON } from "@/components/ui/bits";
import { Md } from "@/components/ui/Md";
import { cn } from "@/lib/utils";

/** Textarea persisted to the local store under `${problemId}:${field}`. */
export function NoteArea({ noteKey, placeholder, rows = 4, label }: { noteKey: string; placeholder: string; rows?: number; label: string }) {
  const hydrated = useHydrated();
  const value = useStore((s) => s.notes[noteKey] ?? "");
  const setNote = useStore((s) => s.setNote);
  return (
    <textarea
      aria-label={label}
      rows={rows}
      value={hydrated ? value : ""}
      onChange={(e) => setNote(noteKey, e.target.value)}
      placeholder={placeholder}
      className="w-full rounded border border-line bg-bg px-2.5 py-2 text-sm leading-6 outline-none focus:border-line-strong placeholder:text-faint resize-y"
    />
  );
}

/** Model answer, hidden until asked for. Nudges the candidate to write first. */
export function ModelAnswer({ text, hasDraft }: { text: string; hasDraft: boolean }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button className="btn" onClick={() => setOpen(true)} title={hasDraft ? undefined : "Write your own answer first; the comparison is where the learning is."}>
        <Eye {...ICON} /> {hasDraft ? "Compare with model answer" : "Reveal model answer"}
      </button>
    );
  return (
    <div className="rounded border border-line bg-inset p-3 animate-fade-in">
      <div className="label mb-1">Model answer</div>
      <Md source={text} />
    </div>
  );
}

/** Typed results, checked against the computed figure before the model answer is opened. */
export function NumberChecks({ checks, storageKey }: { checks: { label: string; unit: string; value: number; tol: number }[]; storageKey: string }) {
  const hydrated = useHydrated();
  const raw = useStore((s) => s.notes[storageKey]);
  const setNote = useStore((s) => s.setNote);
  const [shown, setShown] = useState(false);
  const vals: string[] = hydrated && raw ? JSON.parse(raw) : [];
  const ok = (i: number) => {
    const s = (vals[i] ?? "").replace(/[,₹%\s]/g, "").replace("−", "-");
    return s !== "" && Math.abs(Number(s) - checks[i].value) <= checks[i].tol + 1e-9;
  };
  return (
    <div className="pane p-2.5 space-y-2">
      {checks.map((c, i) => (
        <label key={c.label} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="mr-auto">{c.label}</span>
          <input inputMode="text" value={vals[i] ?? ""} onChange={(e) => { setShown(false); setNote(storageKey, JSON.stringify(checks.map((_, k) => (k === i ? e.target.value : vals[k] ?? "")))); }} className="num h-7 w-24 rounded border border-line bg-bg px-2 text-right outline-none focus:border-line-strong" />
          <span className="text-xs text-muted w-24">{c.unit}</span>
          {shown && <span className={cn("text-xs", ok(i) ? "text-accent" : "text-danger")}>{ok(i) ? "Right" : "Not yet"}</span>}
        </label>
      ))}
      <button className="btn" onClick={() => setShown(true)} disabled={!vals.some((v) => v?.trim())}>Check numbers</button>
    </div>
  );
}

/** Answers of three qualities, marked with the learner's own rubric. */
export function SampleAnswers({ samples, rubric }: { samples: { label: string; text: string; got: number[]; comment: string }[]; rubric: string[] }) {
  return (
    <div className="space-y-2">
      <div className="label">Three answers, marked with the same scheme</div>
      {samples.map((s) => (
        <details key={s.label} className="rounded border border-line">
          <summary className="cursor-pointer px-2.5 py-2 text-sm">{s.label} <span className="num text-muted">{s.got.length}/{rubric.length}</span></summary>
          <div className="px-2.5 pb-2.5 border-t border-line pt-2">
            <Md source={s.text} />
            <p className="mt-2 text-sm leading-6 border-l-2 border-line-strong pl-2.5">{s.comment}</p>
            {s.got.length < rubric.length && (
              <div className="mt-2 text-xs text-muted">
                Missing:
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5">{rubric.filter((_, i) => !s.got.includes(i)).map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

/** Clarifying questions: the interviewer only answers what you ask. */
export function Clarifications({ items, storageKey }: { items: { q: string; a: string }[]; storageKey: string }) {
  const hydrated = useHydrated();
  const raw = useStore((s) => s.notes[storageKey]);
  const setNote = useStore((s) => s.setNote);
  const asked: number[] = hydrated && raw ? JSON.parse(raw) : [];
  const ask = (i: number) => setNote(storageKey, JSON.stringify([...new Set([...asked, i])]));
  return (
    <div className="pane divide-y divide-line">
      {items.map((it, i) => {
        const open = asked.includes(i);
        return (
          <div key={i} className="p-2.5">
            <button onClick={() => ask(i)} disabled={open} className={cn("flex items-start gap-2 text-left text-sm w-full", open ? "text-fg" : "text-muted hover:text-fg")}>
              <MessageCircleQuestion {...ICON} size={15} className="mt-0.5 shrink-0" />
              <span>{it.q}</span>
              {!open && <span className="ml-auto text-xs text-faint whitespace-nowrap pl-2">Ask</span>}
            </button>
            {open && <p className="mt-1.5 ml-[23px] text-sm leading-6 text-fg border-l-2 border-line-strong pl-2.5 animate-fade-in">{it.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
