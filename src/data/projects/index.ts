import { ANALYTICS } from "./analytics";
import { CONSULTING } from "./consulting";
import { DS } from "./ds";
import { PRODUCT } from "./product";
import type { Domain, Project } from "./types";

export type { Domain, Project } from "./types";
export const DOMAINS: { id: Domain; line: string }[] = [
  { id: "Data Science", line: "A model or an experiment that ends in a decision." },
  { id: "Product", line: "Evidence first, then what to build and how to test it." },
  { id: "Analytics", line: "SQL and statistics that find where the money goes." },
  { id: "Consulting", line: "Sizing, economics and a recommendation you can defend." },
];
export const PROJECTS: Project[] = [...DS, ...PRODUCT, ...ANALYTICS, ...CONSULTING];
export const projectBySlug = (s: string) => PROJECTS.find((p) => p.slug === s);
