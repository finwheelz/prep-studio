"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DICTATION, ESSAYS, ESSAY_RUBRIC, TALKS, TALK_RUBRIC } from "@/data/comm";
import { countWords, markDictation } from "@/lib/dictation";
import { cn } from "@/lib/utils";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** Seconds left until `end` (a time in ms), or null when no clock is running. Uses the real time, so a sleeping tab stays right. */
function useLeft(end: number | null) {
  const [, tick] = useState(0);
  useEffect(() => { if (end === null) return; const t = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(t); }, [end]);
  return end === null ? null : Math.max(0, Math.ceil((end - Date.now()) / 1000));
}

function Rubric({ points, done, onDone }: { points: string[]; done: boolean[]; onDone: (d: boolean[]) => void }) {
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-medium">Mark yourself: <span className="num">{done.filter(Boolean).length}</span> of <span className="num">{points.length}</span></legend>
      {points.map((p, i) => (
        <label key={p} className="flex items-start gap-2 py-1 text-sm">
          <input type="checkbox" className="mt-1 accent-[rgb(var(--fg))]" checked={!!done[i]} onChange={() => onDone(points.map((_, k) => (k === i ? !done[k] : !!done[k])))} />{p}
        </label>
      ))}
    </fieldset>
  );
}

function Listen() {
  const [i, setI] = useState(0), [heard, setHeard] = useState(false), [busy, setBusy] = useState(false), [text, setText] = useState(""), [checked, setChecked] = useState(false), [voice, setVoice] = useState<"unknown" | "yes" | "no">("unknown");
  const s = DICTATION[i];
  useEffect(() => {
    if (!("speechSynthesis" in window)) { setVoice("no"); return; }
    const look = () => { if (speechSynthesis.getVoices().some((v) => v.lang.startsWith("en"))) setVoice("yes"); };
    look(); speechSynthesis.addEventListener("voiceschanged", look); const t = setTimeout(() => setVoice((v) => (v === "unknown" ? "no" : v)), 3000);
    return () => { speechSynthesis.removeEventListener("voiceschanged", look); clearTimeout(t); speechSynthesis.cancel(); };
  }, []);
  const play = () => {
    const all = speechSynthesis.getVoices(), u = new SpeechSynthesisUtterance(s.text);
    const v = all.find((x) => x.lang === "en-IN") ?? all.find((x) => x.lang === "en-GB") ?? all.find((x) => x.lang.startsWith("en"));
    if (v) { u.voice = v; u.lang = v.lang; } u.rate = 0.95; setBusy(true); u.onend = () => { setBusy(false); setHeard(true); }; u.onerror = () => setBusy(false);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  const next = () => { speechSynthesis.cancel(); setBusy(false); setI((i + 1) % DICTATION.length); setHeard(false); setText(""); setChecked(false); };
  const m = checked ? markDictation(s.text, text) : null;
  return (
    <section className="pane p-4" aria-labelledby="listen">
      <h2 id="listen" className="text-base font-medium">Type what you hear</h2>
      <p className="text-sm text-muted mt-1">Sentence <span className="num">{i + 1}</span> of <span className="num">{DICTATION.length}</span>, {s.d === 1 ? "easy" : "harder"}. You hear it once, as in a test.</p>
      {voice === "no" ? <p className="text-sm mt-3">Your browser has no English voice. Try Chrome or Edge, or ask a friend to read sentences to you.</p> : (
        <form className="mt-3" onSubmit={(e) => { e.preventDefault(); if (heard && text.trim()) setChecked(true); }}>
          <button type="button" className="btn" onClick={play} disabled={busy || voice !== "yes" || (heard && !checked)}>{busy ? "Speaking…" : checked ? "Hear it again" : heard ? "Played" : "Play the sentence"}</button>
          <label className="block mt-3 text-sm">Your sentence
            <input value={text} onChange={(e) => setText(e.target.value)} readOnly={checked} autoComplete="off" autoCorrect="off" spellCheck={false} className="mt-1 h-9 w-full rounded border border-line bg-bg px-3 text-sm outline-none focus:border-fg" />
          </label>
          <div className="mt-3 flex gap-2">
            <button className="btn-accent" disabled={!heard || !text.trim() || checked}>Check</button>
            {(checked || heard) && <button type="button" className="btn" onClick={next}>Next sentence</button>}
          </div>
        </form>
      )}
      {m && (
        <div className="mt-4 text-sm" role="status">
          <p><span className="num font-medium">{m.right}</span> of <span className="num">{m.total}</span> words right.</p>
          <p className="mt-1 leading-7">{m.marks.map((x, k) => <span key={k} className={cn("mr-1.5", x.state === "missing" && "underline decoration-2 text-danger", x.state === "extra" && "line-through text-muted")}>{x.word}</span>)}</p>
          {m.right < m.total && <p className="text-xs text-muted mt-1">Underlined: missing. Crossed out: not in the sentence.</p>}
        </div>
      )}
    </section>
  );
}

function Talk() {
  const [i, setI] = useState(0), [phase, setPhase] = useState<"idle" | "plan" | "talk" | "done">("idle"), [end, setEnd] = useState<number | null>(null), [done, setDone] = useState<boolean[]>([]), [url, setUrl] = useState<string | null>(null), [mic, setMic] = useState<string | null>(null), [rec, setRec] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null), stream = useRef<MediaStream | null>(null);
  const left = useLeft(end);
  const stop = () => { if (recorder.current?.state === "recording") recorder.current.stop(); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; };
  useEffect(() => stop, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const talk = () => {
    setPhase("talk"); setEnd(Date.now() + 60_000);
    if (stream.current) { const r = new MediaRecorder(stream.current), parts: Blob[] = []; r.ondataavailable = (e) => parts.push(e.data); r.onstop = () => setUrl(URL.createObjectURL(new Blob(parts, { type: r.mimeType }))); r.start(); recorder.current = r; }
  };
  const finish = () => { setPhase("done"); setEnd(null); stop(); };
  useEffect(() => { if (left !== 0) return; if (phase === "plan") talk(); else if (phase === "talk") finish(); }); // eslint-disable-line react-hooks/exhaustive-deps
  const start = async () => {
    setUrl(null); setDone([]); setMic(null);
    if (rec) { try { stream.current = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { setMic("The microphone isn't available, so this talk isn't recorded."); } }
    setPhase("plan"); setEnd(Date.now() + 90_000);
  };
  const reset = (k: number) => { stop(); setI(k); setPhase("idle"); setEnd(null); setUrl(null); setDone([]); };
  return (
    <section className="pane p-4" aria-labelledby="talk">
      <h2 id="talk" className="text-base font-medium">Talk for one minute</h2>
      <p className="text-sm text-muted mt-1">90 seconds to plan, then 60 seconds to speak aloud.</p>
      <p className="mt-3 text-base leading-7">{TALKS[i].prompt}</p>
      {phase === "idle" && <label className="flex items-center gap-2 mt-3 text-sm"><input type="checkbox" className="accent-[rgb(var(--fg))]" checked={rec} onChange={() => setRec(!rec)} />Record me. The recording stays in this tab and is gone when you leave the page.</label>}
      {mic && <p className="text-sm mt-2">{mic}</p>}
      {(phase === "plan" || phase === "talk") && <p className="mt-3 text-sm">{phase === "plan" ? "Plan" : "Speak"}: <span role="timer" className="num text-lg font-medium">{clock(left ?? 0)}</span></p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {phase === "idle" && <button className="btn-accent" onClick={start}>Start planning</button>}
        {phase === "plan" && <button className="btn-accent" onClick={talk}>Start speaking now</button>}
        {phase === "talk" && <button className="btn-accent" onClick={finish}>I have finished</button>}
        {phase === "done" && <button className="btn" onClick={() => reset(i)}>Same topic again</button>}
        {(phase === "idle" || phase === "done") && <button className="btn" onClick={() => reset((i + 1) % TALKS.length)}>Next topic</button>}
      </div>
      {phase === "done" && <>{url && <audio controls src={url} className="mt-4 w-full" aria-label="Your recording" />}<p className="text-sm mt-4"><span className="font-medium">One way to plan it. </span>{TALKS[i].hint}</p><Rubric points={TALK_RUBRIC} done={done} onDone={setDone} /></>}
    </section>
  );
}

function Essay() {
  const [i, setI] = useState(0), [text, setText] = useState(""), [end, setEnd] = useState<number | null>(null), [over, setOver] = useState(false), [done, setDone] = useState<boolean[]>([]);
  const left = useLeft(end), n = countWords(text);
  useEffect(() => { if (left === 0) { setEnd(null); setOver(true); } }, [left]);
  const reset = (k: number) => { setI(k); setText(""); setEnd(null); setOver(false); setDone([]); };
  return (
    <section className="pane p-4" aria-labelledby="essay">
      <h2 id="essay" className="text-base font-medium">Write a short essay</h2>
      <p className="text-sm text-muted mt-1">150 to 200 words in 15 minutes.</p>
      <p className="mt-3 text-base leading-7">{ESSAYS[i].prompt}</p>
      {end === null && !over ? (
        <div className="mt-3 flex gap-2"><button className="btn-accent" onClick={() => setEnd(Date.now() + 900_000)}>Start the clock</button><button className="btn" onClick={() => reset((i + 1) % ESSAYS.length)}>Next topic</button></div>
      ) : (
        <>
          <label className="block mt-3 text-sm">Your essay
            <textarea value={text} onChange={(e) => setText(e.target.value)} readOnly={over} spellCheck={false} rows={12} className="mt-1 w-full rounded border border-line bg-bg p-3 text-sm leading-6 outline-none focus:border-fg" />
          </label>
          <p className="mt-1 text-sm"><span className={cn("num font-medium", n > 200 && "text-danger")}>{n}</span> words{end !== null && <> · <span role="timer" className="num">{clock(left ?? 0)}</span> left</>}</p>
          <div className="mt-3 flex gap-2">
            {!over && <button className="btn-accent" onClick={() => { setEnd(null); setOver(true); }}>I have finished</button>}
            {over && <button className="btn" onClick={() => reset((i + 1) % ESSAYS.length)}>Next topic</button>}
          </div>
        </>
      )}
      {over && <><div className="mt-4 text-sm"><p className="font-medium">One possible plan</p><ul className="list-disc pl-5 mt-1 space-y-1">{ESSAYS[i].plan.map((x) => <li key={x}>{x}</li>)}</ul></div><Rubric points={ESSAY_RUBRIC} done={done} onDone={setDone} /></>}
    </section>
  );
}

export function Speak() {
  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6">
      <h1 className="text-xl font-semibold">Listening, speaking and writing</h1>
      <p className="text-sm text-muted mt-1">Three short exercises, as in automated language tests. The dictation is checked here. You mark the talk and the essay yourself. <Link href="/learn/va-comm" className="underline">How to prepare</Link></p>
      <div className="mt-5 grid gap-4"><Listen /><Talk /><Essay /></div>
    </div>
  );
}
