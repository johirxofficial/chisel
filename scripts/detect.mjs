#!/usr/bin/env node
/**
 * chisel detect — mechanical audit with file and line.
 *
 *   node scripts/detect.mjs src
 *   node scripts/detect.mjs . --json out/audit.json
 *   node scripts/detect.mjs src --min P1 --fail-on P1
 *
 * A scanner is not an audit. It finds the tells that can be spelled as text.
 * Read references/audit.md for the ones that need eyes.
 *
 * Exit codes: 0 clean (at the --fail-on level), 1 findings at or above
 * --fail-on (default P0), 2 bad arguments.
 */

import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import { extname, join, relative, resolve, sep, dirname } from "node:path";
import { pathToFileURL } from "node:url";

import { parseArgs, UsageError } from "./lib/cli.mjs";

const SKIP_DIRS = new Set([
  "node_modules", ".git", ".next", ".nuxt", ".svelte-kit", "dist", "build", "out",
  "coverage", ".cache", ".turbo", "vendor", "__pycache__", ".venv", "target",
]);

const SOURCE_EXT = new Set([
  ".html", ".htm", ".jsx", ".tsx", ".js", ".mjs", ".cjs", ".ts", ".vue",
  ".svelte", ".astro", ".css", ".scss", ".sass", ".less", ".mdx", ".php",
  ".erb", ".twig", ".liquid", ".hbs", ".ejs",
]);

/** Files larger than this are bundles or data, not source a person edits. */
const MAX_BYTES = 1_500_000;

export const SEVERITY_RANK = { P0: 0, P1: 1, P2: 2 };

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu;

/**
 * A file counts as having a focus replacement only when it sets a visible
 * style on focus: a ring, border, shadow, background, underline or a real
 * outline. Naming `:focus-visible` is not enough — `focus-visible:outline-none`
 * and `:focus-visible { outline: none }` remove the indicator by themselves.
 */
const FOCUS_STYLE =
  /(?:focus(?:-visible|-within)?:(?:ring(?!-0\b)|border(?!-none\b)|shadow(?!-none\b)|bg-|underline|outline-(?!none\b|hidden\b))|:(?:focus|focus-within|focus-visible)[^{}]*\{[^}]*(?:outline\s*:(?!\s*(?:none\b|0(?![\d.])))|box-shadow\s*:|border(?:-color|-width)?\s*:|background(?:-color)?\s*:|text-decoration(?:-line)?\s*:))/;

export const RULES = [
  {
    id: "gradient-text",
    severity: "P1",
    title: "Gradient-filled text",
    fix: "Use one solid ink colour. Emphasis comes from size, weight and position.",
    pattern: /(bg-clip-text[\s\S]{0,60}text-transparent|text-transparent[\s\S]{0,60}bg-clip-text|-webkit-background-clip\s*:\s*text)/g,
  },
  {
    id: "gradient-accent",
    severity: "P1",
    title: "Accent gradient fill",
    fix: "One solid accent. Gradients only when they describe light.",
    pattern: /bg-gradient-to-[a-z]+\s+from-(violet|indigo|purple|fuchsia|pink|sky|cyan)[^"'\s]*/g,
  },
  {
    id: "gradient-purple-css",
    severity: "P1",
    title: "Violet gradient in CSS",
    fix: "One solid accent. Gradients only when they describe light.",
    pattern: /(?:linear|radial|conic)-gradient\([^;]{0,200}(violet|purple|indigo|#(?:6366f1|8b5cf6|a855f7|7c3aed|4f46e5|9333ea|a78bfa|818cf8))/gi,
  },
  {
    id: "gradient-decor",
    severity: "P2",
    kind: "count",
    threshold: 2,
    title: "Repeated gradient decoration",
    fix: "Keep at most one gradient, and only where it describes light.",
    pattern: /(?:linear|radial|conic)-gradient\(/g,
  },
  {
    id: "glow-text",
    severity: "P1",
    title: "Glowing text shadow",
    fix: "Solid ink; no halo.",
    pattern: /text-shadow\s*:[^;]*(0\s+0\s+\d+px|#[0-9a-f]{3,8}\s*;)/gi,
  },
  {
    id: "eyebrow-css",
    severity: "P1",
    title: "Tracked uppercase label in CSS",
    fix: "One eyebrow per page at most.",
    pattern: /text-transform\s*:\s*uppercase[^}]{0,240}letter-spacing|letter-spacing\s*:[^;}]{0,30}[^}]{0,200}text-transform\s*:\s*uppercase/gi,
  },
  {
    id: "purple-default",
    severity: "P1",
    title: "Violet/indigo default palette",
    fix: "Take the accent from the product's subject; violet is the training default.",
    pattern: /(violet|indigo|fuchsia)-(400|500|600)|#(6366f1|8b5cf6|a855f7|7c3aed|4f46e5|9333ea)/gi,
  },
  {
    id: "glow",
    severity: "P1",
    title: "Glow shadow",
    fix: "Border or one offset shadow. Nothing glows.",
    pattern: /(shadow-\[0_0_\d+px|drop-shadow-\[0_0_|box-shadow\s*:\s*0\s+0\s+\d+px)/g,
  },
  {
    id: "blur-blob",
    severity: "P1",
    title: "Decorative blur blob",
    fix: "Remove, or make a deliberate scene with a subject.",
    pattern: /(blur-2xl|blur-3xl|filter:\s*blur\((?:6[0-9]|[7-9][0-9]|[1-9]\d{2})px\))/g,
  },
  {
    id: "glass",
    severity: "P1",
    title: "Glassmorphism surface",
    fix: "Opaque surface with a border.",
    pattern: /backdrop-blur|backdrop-filter\s*:\s*blur/g,
  },
  {
    id: "emoji-icon",
    severity: "P1",
    title: "Emoji used as iconography",
    fix: "One icon family, one stroke weight.",
    pattern: EMOJI,
  },
  {
    id: "sparkle-badge",
    severity: "P1",
    title: "Sparkle or rocket badge",
    fix: "Name the capability, not the excitement.",
    pattern: /(✨|🚀|⚡️?|🔥)(?![^<]{0,40}(alt|aria-label))/gu,
  },
  {
    id: "eyebrow",
    severity: "P1",
    title: "Tracked uppercase eyebrow",
    fix: "One eyebrow per page at most, and only if it carries a category.",
    pattern: /(uppercase[^"'\n]{0,80}tracking-(widest|wider|\[0?\.\d+em\])|tracking-(widest|wider)[^"'\n]{0,80}uppercase)/g,
  },
  {
    id: "transition-all",
    severity: "P1",
    title: "transition-all",
    fix: "Transition the properties that change, from the motion tokens.",
    pattern: /\btransition-all\b|transition\s*:\s*all/g,
  },
  {
    id: "hover-scale",
    severity: "P1",
    title: "Hover scaling",
    fix: "Feedback from tone, not size. Cards do not grow.",
    pattern: /hover:scale-\d+|group-hover:scale-\d+|:hover[^{}]*\{[^{}]*transform\s*:[^;}]*scale\(/g,
  },
  {
    id: "pulse",
    severity: "P1",
    title: "Pulsing content",
    fix: "Static status with a label and a shape cue.",
    pattern: /animate-pulse|@keyframes\s+pulse|animation:[^;]*pulse/g,
  },
  {
    id: "rounded-overuse",
    severity: "P2",
    kind: "count",
    threshold: 6,
    title: "Many large or full radii",
    fix: "Two radii: one control, one surface.",
    pattern: /rounded-(3xl|\[2[0-9]px\]|\[3[0-9]px\]|full)/g,
  },
  {
    id: "shadow-overuse",
    severity: "P2",
    kind: "count",
    threshold: 6,
    title: "Shadow on many elements",
    fix: "Borders for structure, one elevation for floating layers.",
    pattern: /shadow-(sm|md|lg|xl|2xl)\b/g,
  },
  {
    id: "arbitrary-space",
    severity: "P2",
    title: "Arbitrary spacing value",
    fix: "Snap to the spacing scale.",
    pattern: /\b[pm][trblxy]?-\[\d+(\.\d+)?(px|rem)\]|\b(gap|gap-x|gap-y)-\[\d+/g,
  },
  {
    id: "arbitrary-colour",
    severity: "P2",
    kind: "count",
    threshold: 4,
    title: "Hard-coded colours in components",
    fix: "Use colour roles from tokens.css.",
    pattern: /#[0-9a-f]{3,8}\b|rgba?\(\s*\d+/g,
    skip: /\.(css|scss|sass|less)$/i,
    ignoreLine: /--[a-z0-9-]+\s*:\s*[^;]*(#[0-9a-f]{3,8}|rgba?\()/i,
  },
  {
    id: "placeholder-data",
    severity: "P1",
    title: "Placeholder identity",
    fix: "Plausible, labelled sample data that fits the domain.",
    pattern: /\b(Acme|Lorem ipsum|John Doe|Jane Doe|example\.com|your-email@|test@test)\b/gi,
  },
  {
    id: "marketing-filler",
    severity: "P1",
    title: "Generated marketing word",
    fix: "Replace with the plain mechanism.",
    pattern: /\b(seamless(ly)?|effortless(ly)?|unleash|elevate your|revolutioniz(e|ing)|supercharge|game-chang(er|ing)|cutting-edge|state-of-the-art|next-gen(eration)?|world-class|best-in-class|AI-powered|synerg(y|ies)|leverage|utilize|empower(s|ed|ing|ment)?|robust|intuitive|delightful|ecosystem|trusted by)\b/gi,
  },
  {
    id: "exclamation",
    severity: "P2",
    title: "Exclamation mark in UI copy",
    fix: "State the fact.",
    // Text nodes only: not arrows (=>), not comments (-->), not JS inside { }, not !=.
    pattern: /(?<![=\-])>[^<{>]{0,80}!(?!=)[^<{>]{0,20}</g,
  },
  {
    id: "outline-none",
    severity: "P0",
    title: "Outline removed without a focus replacement",
    fix: "Use :focus-visible with a 2px ring, offset 2px.",
    pattern: /outline-none|outline\s*:\s*(?:none|0)\b(?!\.)/g,
    skipWhenFocusStyled: true,
  },
  {
    id: "important",
    severity: "P2",
    kind: "count",
    threshold: 5,
    title: "!important used as styling",
    fix: "Specificity problem, not a priority problem.",
    pattern: /!important|className="[^"]*![a-z]/g,
  },
  {
    id: "zindex-bomb",
    severity: "P2",
    title: "Z-index escalation",
    fix: "Layers from tokens or a small documented set.",
    pattern: /z-\[?9{3,}\]?|z-index:\s*[89]\d{2,}/g,
  },
  {
    id: "pure-black-white",
    severity: "P2",
    title: "Pure black or white surface/text",
    fix: "Tint neutrals toward the product hue.",
    pattern: /(#[fF]{3,6}\b|#[0]{3,6}\b|text-white\b|bg-white\b|text-black\b|bg-black\b)/g,
    skip: /\.(css|scss|sass|less|md|mdx)$/i,
  },
  {
    id: "img-alt",
    severity: "P1",
    title: "Image without alt text",
    fix: 'Describe the content, or use alt="" when the image is decorative.',
    pattern: /<img\b(?![^>]*\balt\s*=)(?![^>]*\{\s*(?:\.\.\.|alt\s*\}))[^>]*>/gi,
  },
  {
    id: "zoom-lock",
    severity: "P0",
    title: "Viewport blocks zoom",
    fix: "Remove user-scalable=no and maximum-scale=1; people need 200% zoom.",
    pattern: /user-scalable\s*=\s*(?:no|0)\b|maximum-scale\s*=\s*1(?:\.0+)?(?![\d.])/gi,
  },
  {
    id: "clickable-div",
    severity: "P1",
    title: "Click handler on a non-interactive element",
    fix: "Use a button or a link. If you cannot, add role, tabindex and key handlers.",
    pattern: /<(?:div|span|li|td|p|section|article)\b(?![^>]*\brole\s*=)[^>]*(?:\bonClick|\bonclick|@click|v-on:click)\s*=/g,
  },
  {
    id: "autoplay",
    severity: "P2",
    title: "Autoplay",
    fix: "Start on a user action. A decorative video must be muted, pausable and respect reduced motion.",
    pattern: /\bautoplay\b|\bautoPlay\b/g,
  },
  {
    id: "tiny-text",
    severity: "P2",
    title: "Text under 12px",
    fix: "12px is the floor for UI text. Use the label role.",
    pattern: /font-size\s*:\s*(?:[0-9]|1[01])(?:\.\d+)?px|\bfont\s*:[^;{}]*?\b(?:[0-9]|1[01])(?:\.\d+)?px\b|\btext-\[(?:[0-9]|1[01])(?:\.\d+)?px\]/gi,
  },
  {
    id: "font-cdn",
    severity: "P2",
    title: "Third-party font host",
    fix: "Self-host a subset, or use the framework's font pipeline.",
    pattern: /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|p\.typekit\.net|fonts\.bunny\.net/g,
  },
];

// Every pattern must be global: scanning relies on exec() walking the text.
for (const rule of RULES) {
  if (!rule.pattern.global) rule.pattern = new RegExp(rule.pattern.source, rule.pattern.flags + "g");
}

/* ---------- scanning ---------- */

/** Offsets of every newline, for O(log n) line numbers. */
function newlineOffsets(text) {
  const out = [];
  for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1)) out.push(i);
  return out;
}

function lineNumber(offsets, index) {
  let lo = 0;
  let hi = offsets.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (offsets[mid] < index) lo = mid + 1;
    else hi = mid;
  }
  return lo + 1;
}

function lineBounds(text, index) {
  const start = text.lastIndexOf("\n", index - 1) + 1;
  let end = text.indexOf("\n", index);
  if (end === -1) end = text.length;
  return { start, end };
}

/** A short, trimmed view of the line; centred on the match when the line is very long. */
function excerpt(text, index, { start, end }) {
  let from = start;
  let to = end;
  if (to - from > 140) {
    from = Math.max(start, index - 50);
    to = Math.min(end, from + 140);
  }
  return text.slice(from, to).trim();
}

function shouldSkip(rule, rel) {
  if (rule.skip && rule.skip.test(rel)) return true;
  if (rule.id === "arbitrary-colour" && /tokens\.(css|json)|theme\.css|tailwind\.config/i.test(rel)) return true;
  return false;
}

/**
 * Scan one file's text. Pure: no I/O, so tests can call it directly.
 * Returns findings sorted by line.
 */
export function scanText(text, rel = "input", { min = "P2" } = {}) {
  const minRank = SEVERITY_RANK[min] ?? 2;
  const offsets = newlineOffsets(text);
  const focusStyled = FOCUS_STYLE.test(text);
  const findings = [];

  for (const rule of RULES) {
    if (SEVERITY_RANK[rule.severity] > minRank) continue;
    if (shouldSkip(rule, rel)) continue;
    if (rule.skipWhenFocusStyled && focusStyled) continue;

    rule.pattern.lastIndex = 0;
    const hits = [];
    let m;
    while ((m = rule.pattern.exec(text)) !== null) {
      if (m.index === rule.pattern.lastIndex) rule.pattern.lastIndex++;
      if (m[0] === "") continue;
      const bounds = lineBounds(text, m.index);
      if (rule.ignoreLine && rule.ignoreLine.test(text.slice(bounds.start, bounds.end))) continue;
      hits.push({
        line: lineNumber(offsets, m.index),
        text: excerpt(text, m.index, bounds),
        match: m[0].slice(0, 80),
      });
    }
    rule.pattern.lastIndex = 0;
    if (!hits.length) continue;

    if (rule.kind === "count") {
      if (hits.length < rule.threshold) continue;
      findings.push({
        rule: rule.id,
        severity: rule.severity,
        title: rule.title,
        fix: rule.fix,
        file: rel,
        count: hits.length,
        line: hits[0].line,
        text: `${hits.length} occurrences, first at ${rel}:${hits[0].line}`,
        sample: hits.slice(0, 3).map((h) => h.text),
      });
      continue;
    }

    const seen = new Set();
    for (const h of hits) {
      if (seen.has(h.line)) continue;
      seen.add(h.line);
      findings.push({
        rule: rule.id,
        severity: rule.severity,
        title: rule.title,
        fix: rule.fix,
        file: rel,
        line: h.line,
        text: h.text,
        match: h.match,
      });
    }
  }

  return findings.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || a.line - b.line);
}

async function* walk(root) {
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = join(root, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* walk(full);
    } else if (entry.isFile()) {
      yield full;
    }
  }
}

const HELP = `chisel detect

  <path>             directory or file to scan, default .
  --min P0|P1|P2     only report at or above this severity, default P2
  --fail-on P0|P1|P2|none
                     exit 1 when a finding at or above this level exists, default P0
  --json <file>      write machine-readable findings
  --quiet            summary only
  --help             this text

Exit 0: clean at the --fail-on level. Exit 1: findings. Exit 2: bad arguments.`;

function severityArg(name, value, { allowNone = false } = {}) {
  if (value === undefined) return undefined;
  if (allowNone && value === "none") return "none";
  if (value in SEVERITY_RANK) return value;
  throw new UsageError(`--${name} must be ${allowNone ? "P0, P1, P2 or none" : "P0, P1 or P2"}, got "${value}"`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2), {
    flags: ["help", "quiet"],
    values: ["json", "min", "fail-on"],
    aliases: { h: "help" },
  });

  if (args.help) {
    console.log(HELP);
    return;
  }

  const min = severityArg("min", args.min) ?? "P2";
  const failOn = severityArg("fail-on", args["fail-on"], { allowNone: true }) ?? "P0";

  const target = resolve(args._[0] ?? ".");
  const info = await stat(target).catch(() => null);
  if (!info) throw new UsageError(`No such path: ${target}`);

  const files = [];
  if (info.isFile()) files.push(target);
  else for await (const file of walk(target)) if (SOURCE_EXT.has(extname(file).toLowerCase())) files.push(file);

  const findings = [];
  const skipped = [];
  let scanned = 0;

  for (const file of files) {
    const rel = relative(target, file) || file.split(sep).pop();
    const size = (await stat(file).catch(() => null))?.size ?? 0;
    if (size > MAX_BYTES) {
      skipped.push(rel);
      continue;
    }
    const text = await readFile(file, "utf8").catch(() => "");
    if (!text) continue;
    scanned++;
    findings.push(...scanText(text, rel, { min }));
  }

  findings.sort(
    (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || a.file.localeCompare(b.file) || a.line - b.line,
  );

  const bySeverity = { P0: 0, P1: 0, P2: 0 };
  const byRule = {};
  for (const f of findings) {
    bySeverity[f.severity]++;
    byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  }

  if (!args.quiet) {
    let current = null;
    for (const f of [...findings].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)) {
      if (f.file !== current) {
        current = f.file;
        console.log(`\n${current}`);
      }
      const where = f.count ? `×${f.count} from :${f.line}` : `:${f.line}`;
      console.log(`  ${f.severity}  ${f.rule.padEnd(18)} ${where.padEnd(16)} ${f.text}`);
    }
  }

  console.log(`\n${scanned} files scanned · ${findings.length} findings`);
  console.log(`  P0 ${bySeverity.P0}   P1 ${bySeverity.P1}   P2 ${bySeverity.P2}`);
  const top = Object.entries(byRule).sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (top.length) console.log(`  most common: ${top.map(([k, v]) => `${k} (${v})`).join(", ")}`);
  if (skipped.length) console.log(`  skipped ${skipped.length} file(s) over ${MAX_BYTES / 1_000_000} MB: ${skipped.slice(0, 3).join(", ")}`);

  if (args.json) {
    const out = resolve(args.json);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(
      out,
      JSON.stringify(
        {
          scannedPath: target,
          scannedAt: new Date().toISOString(),
          files: scanned,
          skipped,
          rules: RULES.length,
          failOn,
          totals: { findings: findings.length, bySeverity, byRule },
          findings,
        },
        null,
        2,
      ) + "\n",
    );
    console.log(`  wrote ${out}`);
  }

  const failRank = failOn === "none" ? -1 : SEVERITY_RANK[failOn];
  process.exitCode = findings.some((f) => SEVERITY_RANK[f.severity] <= failRank) ? 1 : 0;
}

const invokedDirectly =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err instanceof UsageError ? err.message : err);
    process.exit(err instanceof UsageError ? 2 : 1);
  });
}
