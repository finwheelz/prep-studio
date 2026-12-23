/** Questions written in content/*.mts. scripts/build-bank.mts proves them and writes bank.json; never edit that file by hand. */
import type { QuizItem } from "@/lib/types";
import BANK from "@/data/bank.json";
import { Item } from "./build";

for (const q of BANK as (Omit<QuizItem, "fixedId" | "check"> & { secs: number })[]) Item({ ...q, check: { bank: true } });
