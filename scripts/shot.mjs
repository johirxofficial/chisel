#!/usr/bin/env node
/**
 * chisel shot — optional screenshots and a saved copy, if Playwright is available.
 *
 *   node scripts/shot.mjs http://localhost:3000 out/
 *   node scripts/shot.mjs examples/after.html out/ --widths 375,768,1440
 *   node scripts/shot.mjs examples/after.html out/ --theme dark --full
 *
 * Never installs anything. If Playwright or its browser is missing it says how
 * to add it and exits with code 2, so a run can continue without screenshots.
 * Exit codes: 0 done, 1 failure, 2 bad arguments or Playwright unavailable.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { parseArgs, toNumber, UsageError } from "./lib/cli.mjs";

const INSTALL_HINT = [
  "The audit can continue from the code; install later if you want visual comparison:",
  "",
  "  npm i -D playwright",
  "  npx playwright install chromium",
].join("\n");

async function loadPlaywright() {
  for (const name of ["playwright", "playwright-core", "@playwright/test"]) {
    try {
      return await import(name);
    } catch {
      /* try the next one */
    }
  }
  return null;
}

function toUrl(target) {
  if (/^https?:\/\//.test(target)) return target;
  const path = resolve(target);
  if (!existsSync(path)) throw new UsageError(`No such file: ${path}`);
  return pathToFileURL(path).href;
}

function slug(target) {
  if (/^https?:\/\//.test(target)) {
    const u = new URL(target);
    return (u.hostname + u.pathname).replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "page";
  }
  return basename(target, extname(target));
}

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const HELP = `chisel shot

  <url|file>          page to capture
  [outDir]            output directory, default out/shots
  --widths a,b,c      viewport widths, default 375,768,1440
  --theme light|dark  emulate prefers-color-scheme, default light
  --full              full-page capture instead of one viewport
  --wait <ms>         settle time after load, default 400
  --save false        do not save the rendered HTML next to the shots

The saved HTML is taken at the widest viewport, with a <base> tag so relative
links still resolve.

Needs Playwright with a Chromium browser:
  npm i -D playwright && npx playwright install chromium`;

async function main() {
  const args = parseArgs(process.argv.slice(2), {
    flags: ["help", "full"],
    values: ["widths", "theme", "wait", "save"],
    aliases: { h: "help" },
  });

  if (args.help) {
    console.log(HELP);
    return;
  }

  const target = args._[0];
  if (!target) throw new UsageError("Give a URL or file. See --help.");

  const theme = args.theme ?? "light";
  if (!["light", "dark"].includes(theme)) throw new UsageError(`--theme must be light or dark, got "${theme}"`);

  const widths = String(args.widths ?? "375,768,1440")
    .split(",")
    .map((w) => Number(w.trim()))
    .filter((w) => Number.isFinite(w) && w >= 200 && w <= 4000);
  if (!widths.length) throw new UsageError("--widths needs numbers between 200 and 4000, e.g. 375,768,1440");

  const wait = args.wait === undefined ? 400 : toNumber("wait", args.wait);
  if (wait < 0) throw new UsageError("--wait must be 0 or more");
  const saveHtml = args.save !== "false";

  const url = toUrl(target);
  const outDir = resolve(args._[1] ?? "out/shots");

  const pw = await loadPlaywright();
  if (!pw) {
    console.error(`Playwright is not installed, so no screenshots were taken.\n${INSTALL_HINT}`);
    process.exit(2);
  }

  let browser;
  try {
    browser = await pw.chromium.launch();
  } catch (err) {
    console.error(`Could not start Chromium (${String(err.message).split("\n")[0]}).\n${INSTALL_HINT}`);
    process.exit(2);
  }

  await mkdir(outDir, { recursive: true });

  const widest = Math.max(...widths);
  const shots = [];
  let savedHtml = null;
  try {
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: width < 600 ? 780 : 960 },
        deviceScaleFactor: 2,
        colorScheme: theme,
      });
      try {
        const page = await context.newPage();
        await page.goto(url, { waitUntil: "networkidle" }).catch(async () => {
          await page.goto(url, { waitUntil: "load" });
        });
        await page.waitForTimeout(wait);
        const file = resolve(outDir, `${slug(target)}-${width}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: Boolean(args.full) });
        shots.push({ width, file });
        console.log(`  ${width}px  ${file}`);

        if (saveHtml && !savedHtml && width === widest) {
          let html = await page.content();
          if (!/<base\s/i.test(html)) {
            html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${escapeHtml(url)}">`);
          }
          const htmlFile = resolve(outDir, `${slug(target)}-original.html`);
          await writeFile(htmlFile, html);
          savedHtml = htmlFile;
          console.log(`  saved     ${htmlFile}`);
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  const name = escapeHtml(slug(target));
  const sheet = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${name} — shots</title>
<style>body{font:14px/1.5 system-ui;margin:24px;background:#f5f1e8;color:#17211e}
figure{margin:0 0 32px}img{max-width:100%;border:1px solid #ddd5c4;border-radius:8px;display:block}
figcaption{font:12px/1.4 ui-monospace,monospace;color:#56615b;margin-top:8px}</style>
${shots.map((s) => `<figure><img src="${escapeHtml(basename(s.file))}" alt="${name} at ${s.width}px, ${theme} theme"><figcaption>${s.width}px · ${theme}</figcaption></figure>`).join("\n")}
</html>
`;

  await writeFile(resolve(outDir, "index.html"), sheet);
  console.log(`\nwrote ${resolve(outDir, "index.html")}`);
}

const invokedDirectly =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err instanceof UsageError ? err.message : (err.message ?? err));
    process.exit(err instanceof UsageError ? 2 : 1);
  });
}
