#!/usr/bin/env node
/**
 * chisel contrast — measure, do not eyeball.
 *
 *   node scripts/contrast.mjs "#2b2b2b" "#faf8f4"
 *   node scripts/contrast.mjs --pair ink surface --tokens src/styles/tokens.json
 *   node scripts/contrast.mjs --tokens src/styles/tokens.json              # whole palette
 *   node scripts/contrast.mjs --tokens src/styles/tokens.json --scheme dark
 *   node scripts/contrast.mjs --tokens src/styles/tokens.json --json out/contrast.json
 *
 * Exit codes: 0 pass, 1 a required pair failed, 2 bad arguments.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { hexToRgb, luminance, contrastExact, contrastRatio } from "./lib/color.mjs";
import { parseArgs, toNumber, UsageError } from "./lib/cli.mjs";

const LEVELS = [
  { min: 7, label: "AAA body" },
  { min: 4.5, label: "AA body" },
  { min: 3, label: "AA large / UI" },
];

function verdict(value) {
  if (value >= 7) return "AAA body";
  if (value >= 4.5) return "AA body";
  if (value >= 3) return "AA large / UI only";
  return "fail";
}

function asHex(value) {
  try {
    return hexToRgb(value).hex;
  } catch (err) {
    throw new UsageError(err.message);
  }
}

function resolveColor(token, tokens, scheme) {
  if (/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(token) && (token.startsWith("#") || !tokens?.[scheme]?.[token])) {
    return asHex(token);
  }
  const palette = tokens?.[scheme];
  if (palette && palette[token]) return palette[token];
  if (!tokens) throw new UsageError(`"${token}" is not a hex colour; pass --tokens to use role names`);
  throw new UsageError(`Unknown colour token "${token}" for scheme "${scheme}"`);
}

const HELP = `chisel contrast

  <fg> <bg>                 two hex colours (#rgb or #rrggbb)
  --pair <fg> <bg>          named tokens from --tokens
  --tokens <file>           tokens.json written by scripts/tokens.mjs
                            on its own, checks every declared pair
  --scheme light|dark       restrict a palette check, or pick the palette for --pair
  --min <n>                 required ratio, default 4.5
  --large                   use the 3:1 threshold
  --json <file>             write the full result
  --all                     same as --tokens on its own

Exit 0: pass. Exit 1: a required pair failed. Exit 2: bad arguments.`;

async function writeJson(path, data) {
  const file = resolve(path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2) + "\n");
  console.log(`wrote ${file}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2), {
    flags: ["help", "large", "all"],
    values: ["pair", "tokens", "scheme", "min", "json"],
    aliases: { h: "help" },
  });

  if (args.help) {
    console.log(HELP);
    return;
  }

  if (args.scheme !== undefined && !["light", "dark"].includes(args.scheme)) {
    throw new UsageError(`--scheme must be light or dark, got "${args.scheme}"`);
  }

  let tokens = null;
  if (args.tokens) {
    const file = resolve(args.tokens);
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch {
      throw new UsageError(`Cannot read tokens file: ${file}`);
    }
    try {
      tokens = JSON.parse(text);
    } catch (err) {
      throw new UsageError(`Tokens file is not valid JSON: ${file} (${err.message})`);
    }
  }

  const wantsPalette = args.all || (tokens && !args.pair && args._.length === 0);
  if (wantsPalette) {
    if (!tokens?.contrast) throw new UsageError("Palette check needs --tokens with a contrast report (run scripts/tokens.mjs first)");
    const schemes = args.scheme ? [args.scheme] : ["light", "dark"];
    const rows = [];
    for (const scheme of schemes) {
      for (const check of tokens.contrast[scheme] ?? []) {
        const fg = tokens[scheme]?.[check.fg];
        const bg = tokens[scheme]?.[check.bg];
        // Re-measure from the stored colours so a hand-edited tokens.json cannot
        // keep a stale "pass". A missing role cannot pass.
        const exact = fg && bg ? contrastExact(fg, bg) : NaN;
        rows.push({
          scheme,
          ...check,
          ratio: fg && bg ? contrastRatio(fg, bg) : null,
          pass: exact >= check.min,
        });
      }
    }
    for (const r of rows) {
      console.log(`${r.pass ? "pass" : "FAIL"}  ${String(r.ratio ?? "n/a").padEnd(5)} min ${r.min}  ${r.scheme}  ${r.label}`);
    }
    const failed = rows.filter((r) => !r.pass).length;
    console.log(`\n${rows.length - failed}/${rows.length} pairs pass`);
    if (args.json) await writeJson(args.json, { pairs: rows, failed });
    process.exitCode = failed ? 1 : 0;
    return;
  }

  const scheme = args.scheme ?? "light";
  let fg;
  let bg;
  if (args.pair) {
    if (args._.length !== 1) throw new UsageError("--pair needs two names: --pair <fg> <bg>");
    fg = resolveColor(args.pair, tokens, scheme);
    bg = resolveColor(args._[0], tokens, scheme);
  } else if (args._.length === 2) {
    fg = asHex(args._[0]);
    bg = asHex(args._[1]);
  } else {
    throw new UsageError("Give two colours, or --tokens for a whole palette. See --help.");
  }

  const min = args.large ? 3 : args.min !== undefined ? toNumber("min", args.min) : 4.5;
  const exact = contrastExact(fg, bg);
  const value = contrastRatio(fg, bg);
  const pass = exact >= min;

  console.log(`${fg} on ${bg}  →  ${value}:1  (${verdict(exact)})  min ${min}  ${pass ? "pass" : "FAIL"}`);

  if (args.json) await writeJson(args.json, { fg, bg, ratio: value, min, pass, level: verdict(exact) });

  process.exitCode = pass ? 0 : 1;
}

const invokedDirectly =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(err instanceof UsageError ? 2 : 1);
  });
}

export { contrastRatio, luminance, hexToRgb, verdict, LEVELS };
