import test from "node:test";
import assert from "node:assert/strict";

import { RULES, scanText } from "../scripts/detect.mjs";

function hitsFor(id, text) {
  const rule = RULES.find((r) => r.id === id);
  assert.ok(rule, `rule ${id} exists`);
  const re = rule.pattern.global
    ? rule.pattern
    : new RegExp(rule.pattern.source, rule.pattern.flags + "g");
  re.lastIndex = 0;
  const out = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    out.push(m[0]);
    if (m.index === re.lastIndex) re.lastIndex++;
  }
  return out;
}

test("rule ids are unique and kebab-cased", () => {
  const ids = RULES.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("every rule has a severity, title and fix", () => {
  for (const rule of RULES) {
    assert.match(rule.severity, /^P[012]$/, rule.id);
    assert.ok(rule.title.length > 4, rule.id);
    assert.ok(rule.fix.length > 10, rule.id);
  }
});

test("gradient text is detected", () => {
  const jsx = '<h1 className="bg-gradient-to-r from-indigo-500 bg-clip-text text-transparent">Hi</h1>';
  assert.ok(hitsFor("gradient-text", jsx).length >= 1);
});

test("violet defaults are detected", () => {
  assert.ok(hitsFor("purple-default", "text-indigo-500").length >= 1);
  assert.ok(hitsFor("purple-default", "background:#8b5cf6").length >= 1);
  assert.equal(hitsFor("purple-default", "text-slate-600").length, 0);
});

test("clean markup does not trip the main rules", () => {
  const clean = `<button class="btn btn-primary" type="button">New survey</button>
<table><caption>Readings</caption><tr><th scope="col">Site</th></tr></table>`;
  for (const id of ["gradient-text", "glow", "glass", "emoji-icon", "marketing-filler", "placeholder-data"]) {
    assert.equal(hitsFor(id, clean).length, 0, `${id} should not match clean markup`);
  }
});

test("emoji are caught but plain arrows are ignored", () => {
  assert.ok(hitsFor("emoji-icon", "<span>⚡</span>").length >= 1);
  assert.equal(hitsFor("emoji-icon", "<span>→</span>").length, 0);
});

test("marketing filler words are caught", () => {
  assert.ok(hitsFor("marketing-filler", "Seamlessly unleash your workflow").length >= 2);
  assert.equal(hitsFor("marketing-filler", "Send the March invoice").length, 0);
});

test("transition-all is caught, specific transitions are not", () => {
  assert.ok(hitsFor("transition-all", 'class="transition-all"').length >= 1);
  assert.equal(hitsFor("transition-all", "transition: opacity 160ms").length, 0);
});

test("regression: the scanned example dashboard is full of findings", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../examples/before.html", import.meta.url), "utf8");
  const ids = new Set();
  for (const rule of RULES) {
    const re = rule.pattern.global ? rule.pattern : new RegExp(rule.pattern.source, rule.pattern.flags + "g");
    re.lastIndex = 0;
    if (re.test(html)) ids.add(rule.id);
  }
  for (const expected of ["gradient-text", "glass", "glow", "emoji-icon", "marketing-filler", "placeholder-data"]) {
    assert.ok(ids.has(expected), `expected ${expected} in before.html`);
  }
});

const flagged = (text, rule, rel = "a.html") => scanText(text, rel).some((f) => f.rule === rule);

const EDGE_CASES = [
  ["arrow functions and negation in JSX are not UI copy", "<ul>{items.map(i => !i.done && <Row/>)}</ul>", "exclamation", false],
  ["conditional JSX is not UI copy", "<div>{!loading && <X/>}</div>", "exclamation", false],
  ["HTML comments are not UI copy", "<div><!-- hi! --></div>", "exclamation", false],
  ["!= in text is not an exclamation", "<p>a != b</p>", "exclamation", false],
  ["exclamation in a text node", "<p>Saved!</p>", "exclamation", true],
  ["focus:outline-none alone is P0", '<button class="focus:outline-none">x</button>', "outline-none", true],
  ["focus:outline-none with a ring is fine", '<button class="focus:outline-none focus:ring-2">x</button>', "outline-none", false],
  [":focus with only outline:none is P0", "button:focus { outline: none; }", "outline-none", true],
  ["outline: 0 is P0", "a { outline: 0; }", "outline-none", true],
  ["outline: 0.5px is not removal", "a { outline: 0.5px solid red; }", "outline-none", false],
  [":focus-visible styling excuses a reset", ":focus-visible{outline:2px solid}\na{outline:none}", "outline-none", false],
  ["focus-visible:outline-none alone is still a reset", '<button class="focus-visible:outline-none">x</button>', "outline-none", true],
  [":focus-visible that only removes the outline is P0", ":focus-visible{outline:none}\na{outline:none}", "outline-none", true],
  [":focus-visible with only an offset is not a replacement", ":focus-visible{outline-offset:2px}\na{outline:none}", "outline-none", true],
  ["focus-visible:ring-0 is not a replacement", '<button class="focus:outline-none focus-visible:ring-0">x</button>', "outline-none", true],
  ["focus-visible:ring-2 is a replacement", '<button class="focus:outline-none focus-visible:ring-2">x</button>', "outline-none", false],
  ["focus-visible:outline-2 is a replacement", '<button class="focus:outline-none focus-visible:outline-2">x</button>', "outline-none", false],
  ["maximum-scale=1.5 allows zoom", '<meta name="viewport" content="width=device-width, maximum-scale=1.5">', "zoom-lock", false],
  ["maximum-scale=1 blocks zoom", '<meta name="viewport" content="width=device-width, maximum-scale=1">', "zoom-lock", true],
  ["user-scalable=no blocks zoom", '<meta name="viewport" content="user-scalable=no">', "zoom-lock", true],
  ["img without alt", '<img src="x.png">', "img-alt", true],
  ["img with empty alt", '<img src="x.png" alt="">', "img-alt", false],
  ["img with spread props", "<img {...props} />", "img-alt", false],
  ["img with Vue :alt", '<img :alt="a" src="x">', "img-alt", false],
  ["svg <image> is not <img>", '<svg><image href="x"/></svg>', "img-alt", false],
  ["div with onClick", "<div onClick={go}>x</div>", "clickable-div", true],
  ["div with role and onClick", '<div role="button" tabIndex={0} onClick={go}>x</div>', "clickable-div", false],
  ["button with onClick", "<button onClick={go}>x</button>", "clickable-div", false],
  ["font-size 10px", "a{font-size:10px}", "tiny-text", true],
  ["font-size 12px", "a{font-size:12px}", "tiny-text", false],
  ["font-size 110px", "a{font-size:110px}", "tiny-text", false],
  ["font shorthand 11px", "a{font: 400 11px/1 mono}", "tiny-text", true],
  ["font shorthand 16px", "a{font: 400 16px/1.5 sans}", "tiny-text", false],
  ["tailwind text-[10px]", '<p class="text-[10px]">', "tiny-text", true],
  ["CSS hover scale", ".card:hover { transform: scale(1.05); }", "hover-scale", true],
  ["CSS hover translate", ".card:hover { transform: translateY(-1px); }", "hover-scale", false],
  ["new marketing word", "<p>A robust platform</p>", "marketing-filler", true],
  ["marketing word inside an identifier", "function robustParse(){}", "marketing-filler", false],
  ["Google Fonts host", '<link href="https://fonts.googleapis.com/css2?family=Inter">', "font-cdn", true],
  ["autoplay attribute", "<video autoplay muted>", "autoplay", true],
];

for (const [name, text, rule, expected] of EDGE_CASES) {
  test(`${rule}: ${name}`, () => {
    assert.equal(flagged(text, rule), expected);
  });
}

test("count rules respect their threshold", () => {
  const twoGradients = "a{background:linear-gradient(red,blue)}b{background:linear-gradient(red,blue)}";
  assert.ok(flagged(twoGradients, "gradient-decor"));
  assert.ok(!flagged("a{background:linear-gradient(red,blue)}", "gradient-decor"));
});

test("findings carry the right line numbers on long files", () => {
  const text = "<p>ok</p>\n".repeat(500) + "<p>Saved!</p>\n";
  const hit = scanText(text, "big.html").find((f) => f.rule === "exclamation");
  assert.equal(hit.line, 501);
});

test("--min filters by severity", () => {
  const text = '<meta name="viewport" content="user-scalable=no"><p>Saved!</p>';
  const p0 = scanText(text, "a.html", { min: "P0" });
  assert.ok(p0.length >= 1 && p0.every((f) => f.severity === "P0"));
});

test("every rule pattern is global so exec() can walk the text", () => {
  for (const rule of RULES) assert.ok(rule.pattern.global, rule.id);
});
