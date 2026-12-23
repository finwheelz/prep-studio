import Link from "next/link";
import { DOMAINS, PROJECTS } from "@/data/projects";

export const metadata = { title: "Projects · Prep Studio" };

export default function Page() {
  return (
    <div className="max-w-[900px] mx-auto p-4 space-y-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="text-sm text-muted mt-1 max-w-[70ch]">
          {PROJECTS.length} finished projects on public data. Open one, read it from start to end, then decide whether it fits your resume. Before you list one, run it yourself and change something: each page ends with ideas.
        </p>
      </header>
      {DOMAINS.map((d) => (
        <section key={d.id} className="pane" aria-labelledby={`d-${d.id}`}>
          <div className="p-3 border-b border-line">
            <h2 id={`d-${d.id}`} className="text-base font-semibold">{d.id}</h2>
            <p className="text-xs text-muted mt-0.5">{d.line}</p>
          </div>
          <ul className="divide-y divide-line">
            {PROJECTS.filter((p) => p.domain === d.id).map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="block px-3 py-3 hover:bg-inset">
                  <div className="flex items-baseline gap-3">
                    <h3 className="flex-1 text-sm font-medium">{p.title}</h3>
                    <span className="num text-2xs text-muted shrink-0">{p.mins} min</span>
                  </div>
                  <p className="text-sm text-muted mt-1 max-w-[75ch]">{p.result}</p>
                  <p className="text-xs text-faint mt-1.5">{p.skills.join(" · ")}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
