import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

import { RULES } from "../scripts/detect.mjs";
import { buildTokens, renderTailwind, renderCss } from "../scripts/tokens.mjs";
import { contrastExact } from "../scripts/lib/color.mjs";

const read = (p) => readFile(new URL(p, import.meta.url), "utf8");

async function frontmatter() {
  const skill = await read("../SKILL.md");
  const m = skill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(m, "SKILL.md starts with frontmatter");
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^\s*([a-z-]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].replace(/\r$/, "").replace(/^"(.*)"$/, "$1");
  }
  return out;
}

test("README rule count matches the scanner", async () => {
  const readme = await read("../README.md");
  const match = readme.match(/Scans source for (\d+) known generation artefacts/);
  assert.ok(match, "README should state the rule count");
  assert.equal(Number(match[1]), RULES.length, "README is out of date with RULES");
});

test("version is the same everywhere, and package.json is the source", async () => {
  const pkg = JSON.parse(await read("../package.json"));
  const fm = await frontmatter();
  const readme = await read("../README.md");
  const changelog = await read("../CHANGELOG.md");

  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
  assert.equal(fm.version, pkg.version, "SKILL.md metadata.version");
  assert.ok(readme.includes(`version-${pkg.version}`), "README badge");
  assert.ok(changelog.includes(`## [${pkg.version}]`), "CHANGELOG has an entry for this version");
});

test("SKILL.md frontmatter satisfies the Agent Skills format", async () => {
  const fm = await frontmatter();
  assert.match(fm.name, /^[a-z0-9]+(-[a-z0-9]+)*$/, "name is lowercase kebab-case");
  assert.ok(fm.name.length <= 64);
  assert.ok(fm.description.length > 40 && fm.description.length <= 1024, `description is ${fm.description.length} chars`);
});

test("npm test works on every supported Node version", async () => {
  const pkg = JSON.parse(await read("../package.json"));
  assert.ok(!/node --test\s+test\/?\s*$/.test(pkg.scripts.test), "a directory argument fails on Node 22+");
  for (const file of ["../README.md", "../CONTRIBUTING.md", "../.github/workflows/test.yml"]) {
    assert.ok(!/node --test test\/?(\s|$|`)/.test(await read(file)), `${file} still uses a directory argument`);
  }
});

test("SKILL.md lists every reference file, and every reference file is listed", async () => {
  const skill = await read("../SKILL.md");
  const files = (await readdir(new URL("../references/", import.meta.url))).filter((f) => f.endsWith(".md"));
  assert.ok(files.length >= 13);
  for (const file of files) assert.ok(skill.includes(file), `SKILL.md missing ${file}`);
});

test("audit.md documents every scanner rule", async () => {
  const audit = await read("../references/audit.md");
  for (const rule of RULES) assert.ok(audit.includes(`\`${rule.id}\``), `audit.md missing ${rule.id}`);
});

test("tailwind output uses @theme inline, never a self-referencing @theme", () => {
  const css = renderTailwind(buildTokens({}), {});
  assert.match(css, /@theme inline \{/);
  assert.ok(!/@theme\s*\{/.test(css), "plain @theme would define cyclic colour vars");
});

test("shadows are neutral, not tied to the light border colour", () => {
  const css = renderCss(buildTokens({}), {});
  assert.match(css, /--shadow-1: 0 1px 2px rgb\(0 0 0/);
  assert.ok(!/--shadow-1: [^;]*var\(--color-border\)/.test(css));
});

test("no script contains the old manual file URL hack", async () => {
  for (const file of ["tokens.mjs", "contrast.mjs", "detect.mjs", "shot.mjs"]) {
    const src = await read(`../scripts/${file}`);
    assert.ok(!src.includes('replace(/ /g, "%20")'), `${file} still encodes file URLs by hand`);
    assert.ok(src.includes("pathToFileURL"), `${file} uses pathToFileURL`);
  }
});

test("portable prompt covers the passes, the bans and the twelve-step scale", async () => {
  const prompt = await read("../portable/chisel-prompt.md");
  for (const pass of ["System", "Structure", "Type", "Colour", "Chrome", "Words", "Detail", "Motion"]) {
    assert.ok(prompt.includes(pass), `portable prompt missing ${pass}`);
  }
  assert.match(prompt, /Gradient text/);
  assert.match(prompt, /4\.5:1/);
  assert.match(prompt, /12 steps/);
});

/* ---- the example has to pass its own rules ---- */

function parseRoles(css, selectorRe) {
  const block = css.match(selectorRe);
  assert.ok(block, `block ${selectorRe} found`);
  const roles = {};
  for (const m of block[1].matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)) roles[m[1]] = m[2];
  return roles;
}

test("example: no inline style attributes", async () => {
  assert.ok(!/style="/.test(await read("../examples/after.html")));
});

test("example: its own palette clears its own contrast gates in both themes", async () => {
  const html = await read("../examples/after.html");
  const light = parseRoles(html, /:root \{([\s\S]*?)\n  \}/);
  const dark = parseRoles(html, /prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\n    \}/);
  for (const [name, p] of [["light", light], ["dark", { ...light, ...dark }]]) {
    const surfaces = [p.paper, p["paper-raised"], p["paper-sunken"]];
    for (const text of ["ink", "ink-muted", "ink-subtle", "teal", "amber", "rust"]) {
      for (const bg of surfaces) {
        assert.ok(contrastExact(p[text], bg) >= 4.5, `${name}: ${text} on ${bg} is below 4.5`);
      }
    }
    for (const bg of surfaces) {
      assert.ok(contrastExact(p["rule-strong"], bg) >= 3, `${name}: rule-strong on ${bg} is below 3`);
    }
  }
});

test("example: two weights and four size roles", async () => {
  const html = await read("../examples/after.html");
  const css = html.slice(html.indexOf("<style>"), html.indexOf("</style>"));
  const weights = new Set();
  for (const m of css.matchAll(/font-weight:\s*([^;]+);/g)) weights.add(m[1].trim());
  for (const m of css.matchAll(/\bfont:\s*(\d{3}|var\(--(?:regular|strong)\))\s/g)) weights.add(m[1]);
  const norm = (w) => (w === "400" || w === "var(--regular)" ? "regular" : w === "600" || w === "var(--strong)" ? "strong" : w);
  assert.deepEqual([...new Set([...weights].map(norm))].sort(), ["regular", "strong"]);

  const sizes = new Set();
  const roleOf = (expr) => (expr.match(/var\(--(label|body|h2|display)\)/) ?? [])[1] ?? expr;
  for (const m of css.matchAll(/font-size:\s*([^;]+);/g)) sizes.add(roleOf(m[1]));
  for (const m of css.matchAll(/\bfont:\s*[^;]*?var\(--(label|body|h2|display)\)/g)) sizes.add(m[1]);
  assert.deepEqual([...sizes].sort(), ["body", "display", "h2", "label"]);
});

test("example: touch targets, reduced motion and clipped focus rings are handled", async () => {
  const html = await read("../examples/after.html");
  assert.match(html, /@media \(pointer: coarse\)[\s\S]*height: 44px/);
  assert.match(html, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(html, /\.segmented button:focus-visible \{ outline-offset: -2px/);
  assert.ok(!/<div class="sites?"/.test(html), "lists are real lists");
});
