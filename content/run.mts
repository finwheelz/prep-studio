/**
 * Runs the program exactly as it is shown to the learner, so the key comes from the displayed text.
 * Two small languages, integers only:
 *   pseudo  "x = 3", "while x > 0" … "end while", "for i = 1 to n [step k]" … "end for", "if … " / "else" / "end if", "print x".
 *           DIV is whole-number division, MOD the remainder. Arrays start at 1.
 *   c       a C fragment with int variables, arrays, for/while/if, functions and printf("%d …").
 */
const LIMIT = 100000;
const guard = "if (++$n > " + LIMIT + ") throw new Error('endless loop');";
function exec(js: string): string { const out: (number | string)[] = []; new Function("$out", "$div", `let $n = 0;\n${js}`)((x: number | string) => out.push(x), (a: number, b: number) => { if (b === 0) throw new Error("division by zero"); return Math.trunc(a / b); }); return out.join(""); }

export function pseudo(src: string): string {
  const vars = new Set<string>();
  const ex = (e: string) => e.replace(/\bMOD\b/g, "%").replace(/([\w[\]]+|\([^()]*\))\s+DIV\s+([\w[\]]+|\([^()]*\))/g, "$div($1, $2)").replace(/\bAND\b/g, "&&").replace(/\bOR\b/g, "||").replace(/\bNOT\b/g, "!").replace(/<>/g, "!==").replace(/(?<![<>!=])=(?!=)/g, "===");
  const js = src.trim().split("\n").map((raw) => {
    const l = raw.trim(); let m: RegExpExecArray | null;
    if ((m = /^for (\w+) = (.+) to (.+?)(?: step (-?\d+))?$/.exec(l))) { vars.add(m[1]); const s = Number(m[4] ?? 1); return `for (${m[1]} = ${ex(m[2])}; ${m[1]} ${s > 0 ? "<=" : ">="} ${ex(m[3])}; ${m[1]} += ${s}) { ${guard}`; }
    if ((m = /^while (.+)$/.exec(l))) return `while (${ex(m[1])}) { ${guard}`;
    if ((m = /^if (.+)$/.exec(l))) return `if (${ex(m[1])}) {`;
    if (l === "else") return "} else {";
    if (/^end (while|for|if)$/.test(l)) return "}";
    if ((m = /^print (.+)$/.exec(l))) return `$out(${ex(m[1])}); $out(" ");`;
    if ((m = /^(\w+) = \[(.+)\]$/.exec(l))) { vars.add(m[1]); return `${m[1]} = [undefined, ${m[2]}];`; }
    if ((m = /^(\w+)(\[.+?\])? = (.+)$/.exec(l))) { vars.add(m[1]); return `${m[1]}${m[2] ?? ""} = ${ex(m[3])};`; }
    throw new Error(`cannot read line: ${l}`);
  }).join("\n");
  return exec(`let ${[...vars].join(", ")};\n${js}`).trim();
}

export function c(src: string): string {
  let s = src.replace(/\/\/.*$/gm, "");
  s = s.replace(/^\s*int (\w+)\(([^)]*)\)\s*\{/gm, (_, f, a: string) => `function ${f}(${a.replace(/\bint\s+/g, "")}) {`);
  s = s.replace(/\bint (\w+)\[\d*\]\s*=\s*\{([^}]*)\}/g, "let $1 = [$2]").replace(/\bint /g, "let ");
  s = s.replace(/printf\("((?:%d|[^"%])*)"\s*(?:,\s*([^;]*))?\);/g, (_, f: string, a = "") => { const args = a ? a.split(/,(?![^(]*\))/) : []; return f.split(/(%d)/).filter(Boolean).map((x) => (x === "%d" ? `$out(${args.shift()});` : `$out(${JSON.stringify(x)});`)).join(" "); });
  // Integer division truncates in C. Only simple operands are used in these programs.
  s = s.replace(/([\w)\]]+)\s*\/\s*(\w+)/g, "$div($1, $2)").replace(/(\w+)\s*\/=\s*(\w+)/g, "$1 = $div($1, $2)");
  s = s.replace(/\b(while|for)\s*(\((?:[^()]|\([^()]*\))*\))\s*\{/g, `$1 $2 { ${guard}`);
  return exec(s).trim();
}
