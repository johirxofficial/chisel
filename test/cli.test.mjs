import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = (name) => fileURLToPath(new URL(`../scripts/${name}`, import.meta.url));
const root = fileURLToPath(new URL("..", import.meta.url));
const run = (name, args = [], opts = {}) =>
  spawnSync(process.execPath, [script(name), ...args], { encoding: "utf8", cwd: root, ...opts });

const tmp = () => mkdtempSync(join(tmpdir(), "chisel-"));

test("tokens: writes three files and exits 0 for the example config", () => {
  const out = tmp();
  const r = run("tokens.mjs", ["--config", "chisel.tokens.json", "--out", out]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ["tokens.css", "theme.css", "tokens.json"]) assert.ok(existsSync(join(out, f)), f);
  assert.equal(JSON.parse(readFileSync(join(out, "tokens.json"), "utf8")).schema, 2);
});

test("tokens: bad input is a usage error, not garbage output", () => {
  assert.equal(run("tokens.mjs", ["--accent", "abc", "--out", tmp()]).status, 2);
  assert.equal(run("tokens.mjs", ["--accent"]).status, 2);
  assert.equal(run("tokens.mjs", ["--bogus"]).status, 2);
  assert.equal(run("tokens.mjs", ["--config", "missing.json"]).status, 2);
  const bad = join(tmp(), "bad.json");
  writeFileSync(bad, "{ nope");
  assert.equal(run("tokens.mjs", ["--config", bad, "--out", tmp()]).status, 2);
});

test("tokens: --accent overrides the config and the neutral follows the accent", () => {
  const out = tmp();
  const r = run("tokens.mjs", ["--accent", "20", "--out", out]);
  assert.equal(r.status, 0, r.stderr);
  const cfg = JSON.parse(readFileSync(join(out, "tokens.json"), "utf8")).config;
  assert.equal(cfg.accent.hue, 20);
  assert.equal(cfg.neutral.hue, 20);
});

test("contrast: --tokens on its own checks the whole palette", () => {
  const out = tmp();
  run("tokens.mjs", ["--config", "chisel.tokens.json", "--out", out]);
  const all = run("contrast.mjs", ["--tokens", join(out, "tokens.json")]);
  assert.equal(all.status, 0, all.stderr);
  assert.match(all.stdout, /58\/58 pairs pass/);
  const dark = run("contrast.mjs", ["--tokens", join(out, "tokens.json"), "--scheme", "dark"]);
  assert.match(dark.stdout, /29\/29 pairs pass/);
});

test("contrast: re-measures instead of trusting a stored pass", () => {
  const out = tmp();
  run("tokens.mjs", ["--config", "chisel.tokens.json", "--out", out]);
  const file = join(out, "tokens.json");
  const data = JSON.parse(readFileSync(file, "utf8"));
  data.light.ink = data.light.surface; // sabotage
  writeFileSync(file, JSON.stringify(data));
  assert.equal(run("contrast.mjs", ["--tokens", file]).status, 1);
  delete data.light.ink; // a missing role cannot keep a stored pass
  writeFileSync(file, JSON.stringify(data));
  assert.equal(run("contrast.mjs", ["--tokens", file]).status, 1);
});

test("contrast: pairs, thresholds and errors", () => {
  assert.equal(run("contrast.mjs", ["#111", "#fafafa"]).status, 0);
  assert.equal(run("contrast.mjs", ["#888", "#fff"]).status, 1);
  assert.equal(run("contrast.mjs", ["#888", "#fff", "--large"]).status, 0);
  assert.equal(run("contrast.mjs", ["#xyz", "#fff"]).status, 2);
  assert.equal(run("contrast.mjs", ["--min"]).status, 2);
  assert.equal(run("contrast.mjs", []).status, 2);
});

test("detect: exit codes follow --fail-on", () => {
  const dir = tmp();
  writeFileSync(join(dir, "a.html"), "<p>Saved!</p><h1>Seamless</h1>");
  assert.equal(run("detect.mjs", [dir]).status, 0, "P1/P2 do not fail by default");
  assert.equal(run("detect.mjs", [dir, "--fail-on", "P1"]).status, 1);
  assert.equal(run("detect.mjs", [dir, "--fail-on", "none"]).status, 0);
  writeFileSync(join(dir, "b.html"), '<meta name="viewport" content="user-scalable=no">');
  assert.equal(run("detect.mjs", [dir]).status, 1, "P0 fails by default");
  assert.equal(run("detect.mjs", [dir, "--fail-on", "P3"]).status, 2);
  assert.equal(run("detect.mjs", [dir, "--josn", "x"]).status, 2);
  assert.equal(run("detect.mjs", [dir, "-z"]).status, 2, "unknown short flags are errors");
  assert.equal(run("detect.mjs", ["-h"]).status, 0, "short aliases still work");
  assert.equal(run("detect.mjs", [join(dir, "missing")]).status, 2);
});

test("detect: the shipped examples behave as documented", () => {
  assert.match(run("detect.mjs", ["examples/after.html"]).stdout, /0 findings/);
  const before = run("detect.mjs", ["examples/before.html", "--quiet"]).stdout;
  const n = Number(before.match(/(\d+) findings/)[1]);
  assert.ok(n >= 50, `before.html has ${n} findings`);
});

test("detect: --json writes a report", () => {
  const out = join(tmp(), "audit.json");
  run("detect.mjs", ["examples/before.html", "--quiet", "--json", out]);
  const report = JSON.parse(readFileSync(out, "utf8"));
  assert.equal(report.rules, 33);
  assert.ok(report.findings.length > 0);
});

test("shot: argument errors are usage errors and a missing browser exits 2", () => {
  assert.equal(run("shot.mjs", []).status, 2);
  assert.equal(run("shot.mjs", ["examples/after.html", "--theme", "sepia"]).status, 2);
  assert.equal(run("shot.mjs", ["examples/after.html", "--widths", "abc"]).status, 2);
  assert.equal(run("shot.mjs", ["nope.html"]).status, 2);
});
