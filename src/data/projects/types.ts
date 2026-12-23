export type Domain = "Data Science" | "Product" | "Analytics" | "Consulting";

export interface ProjectStep {
  title: string;
  /** Markdown. Every measured number comes from results.json, never typed by hand. */
  md: string;
  /** Section number in the project's script ("# 3. ..."), shown under the step. */
  code?: number;
}

export interface Project {
  slug: string;
  domain: Domain;
  title: string;
  /** The answer in one sentence. */
  result: string;
  question: string;
  skills: string[];
  /** Minutes to read end to end. */
  mins: number;
  data: { name: string; url?: string; note: string }[];
  script: string;
  run: string;
  files: { name: string; what: string }[];
  steps: ProjectStep[];
  decision: string;
  limits: string[];
  /** Questions an interviewer is likely to ask, with short answers. */
  ask: { q: string; a: string }[];
  /** Ways to make it your own before it goes on a resume. */
  own: string[];
}

export const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
/** 1,234,567 for data from abroad; inr() groups as 12,34,567 for rupees and Indian counts. */
export const num = (x: number, d = 0) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const inr = (x: number, d = 0) => x.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
export const r1 = (x: number) => Math.round(x * 10) / 10;
export const chart = (spec: object) => "\n```chart\n" + JSON.stringify(spec) + "\n```\n";
export const table = (head: string[], rows: (string | number)[][]) => `\n| ${head.join(" | ")} |\n|${head.map(() => "---").join("|")}|\n${rows.map((r) => `| ${r.join(" | ")} |`).join("\n")}\n`;
export const UCI_RETAIL = { name: "UCI Online Retail II", url: "https://archive.ics.uci.edu/dataset/502/online+retail+ii", note: "Every order line of a UK online gift shop, December 2009 to December 2011. Many customers are small shops. Free to use with credit (CC BY 4.0)." };
