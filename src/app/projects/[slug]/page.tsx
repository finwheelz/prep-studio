import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROJECTS, projectBySlug, type Project } from "@/data/projects";
import { Md } from "@/components/ui/Md";

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map((p) => ({ slug: p.slug }));
export const generateMetadata = ({ params }: { params: { slug: string } }) => ({ title: `${projectBySlug(params.slug)?.title ?? "Project"} · Prep Studio` });

/** Section n of the project's script: from "# n. ..." (or "-- n_...") to the next numbered section. Read when the site is built. */
function sections(p: Project) {
  const src = readFileSync(join(process.cwd(), "public", "projects", p.slug, p.script), "utf8").replace(/\r\n/g, "\n");
  const out: Record<number, string> = {};
  for (const part of src.split(/\n(?=(?:# \d+\. |-- \d_))/)) {
    const n = part.match(/^(?:# (\d+)\. |-- (\d)_)/);
    if (n) out[Number(n[1] ?? n[2])] = part.replace(/\nPath\(__file__\)[\s\S]*$/, "").trim();
  }
  return out;
}

export default function Page({ params }: { params: { slug: string } }) {
  const p = projectBySlug(params.slug);
  if (!p) notFound();
  const code = sections(p);
  const lang = p.script.endsWith(".sql") ? "SQL" : "Python";
  const file = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/projects/${p.slug}/${name}`;
  return (
    <article className="max-w-[820px] mx-auto p-4 pb-16 space-y-8">
      <header className="space-y-3">
        <nav className="text-xs text-muted" aria-label="Breadcrumb"><Link href="/projects" className="hover:text-fg underline underline-offset-2">Projects</Link> / {p.domain}</nav>
        <h1 className="text-2xl font-semibold tracking-tight">{p.title}</h1>
        <p className="text-sm text-muted max-w-[70ch]">{p.question}</p>
        <div className="pane p-3">
          <h2 className="text-xs font-medium text-muted">Answer</h2>
          <p className="text-base mt-1 max-w-[65ch]">{p.result}</p>
        </div>
        <p className="text-xs text-muted">{p.mins} min · {p.skills.join(" · ")}</p>
      </header>

      <section aria-labelledby="data" className="space-y-2">
        <h2 id="data" className="text-lg font-semibold">Data and files</h2>
        <ul className="text-sm space-y-1.5">
          {p.data.map((d) => (
            <li key={d.name}>{d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">{d.name}</a> : <span className="font-medium">{d.name}</span>}: <span className="text-muted">{d.note}</span></li>
          ))}
        </ul>
        <ul className="text-sm space-y-1.5">
          {p.files.map((f) => (
            <li key={f.name}><a href={file(f.name)} download className="font-mono text-xs text-accent underline underline-offset-2">{f.name}</a>: <span className="text-muted">{f.what}</span></li>
          ))}
        </ul>
        <pre className="pane p-3 text-xs overflow-x-auto"><code>{p.run}</code></pre>
      </section>

      {p.steps.map((s, i) => (
        <section key={s.title} aria-labelledby={`s${i}`} className="space-y-2">
          <h2 id={`s${i}`} className="text-lg font-semibold"><span className="num text-faint mr-2">{i + 1}</span>{s.title}</h2>
          <Md source={s.md} className="md" />
          {s.code && code[s.code] ? (
            <details className="pane">
              <summary className="cursor-pointer px-3 py-2 text-xs text-muted hover:text-fg">Show the {lang} for this step</summary>
              <pre className="border-t border-line p-3 text-xs overflow-x-auto"><code>{code[s.code]}</code></pre>
            </details>
          ) : null}
        </section>
      ))}

      <section aria-labelledby="decision" className="pane p-3">
        <h2 id="decision" className="text-lg font-semibold">Recommendation</h2>
        <p className="text-sm mt-1 max-w-[70ch]">{p.decision}</p>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits" className="text-lg font-semibold">What this can&apos;t tell you</h2>
        <ul className="list-disc pl-5 text-sm space-y-1 mt-2 max-w-[70ch]">{p.limits.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>

      <section aria-labelledby="ask">
        <h2 id="ask" className="text-lg font-semibold">Questions you should be ready for</h2>
        <div className="pane mt-2 divide-y divide-line">
          {p.ask.map((a) => (
            <details key={a.q}>
              <summary className="cursor-pointer px-3 py-2.5 text-sm font-medium">{a.q}</summary>
              <p className="px-3 pb-3 text-sm text-muted max-w-[70ch]">{a.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="own">
        <h2 id="own" className="text-lg font-semibold">Make it yours before it goes on your resume</h2>
        <p className="text-sm text-muted mt-1 max-w-[70ch]">Anyone can open this page, so an interviewer may have seen it. Run it, do at least one of these, and list only what you did yourself.</p>
        <ul className="list-disc pl-5 text-sm space-y-1 mt-2 max-w-[70ch]">{p.own.map((o) => <li key={o}>{o}</li>)}</ul>
      </section>
    </article>
  );
}
