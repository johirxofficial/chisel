# Contributing

Chisel is a method plus a small toolkit. The method is the product; the scripts exist to make it measurable.

## Ways to contribute

- A new scanner rule (`scripts/detect.mjs`) for a generation artefact that can be spelled as text, with a severity and a fix.
- A reference section that closes a real gap: a platform, a script, a component family, a language.
- A bug in the scripts, tests or examples. The examples are held to the same gates as the method; a test measures them.
- A before/after pair that shows the method working on a new kind of screen.

## Rules for changes

1. **Specific beats general.** Numbers, file locations, code snippets. "Use good spacing" helps nobody.
2. **No borrowed text.** Write it yourself. Do not copy prose from other design guides or skills.
3. **No new dependencies.** The scripts run on Node alone. Playwright stays optional.
4. **Do not break the gates.** If a pass or rule changes, update `SKILL.md`, the relevant reference and the tests together.
5. **Version the palette.** If you change generated tokens or the scanner rule set, bump the version and add a CHANGELOG entry.

## Before opening a pull request

```sh
node --test                                      # no directory argument: it fails on Node 22+
node scripts/detect.mjs examples/after.html --fail-on P2   # must stay at 0 findings
node scripts/tokens.mjs --config chisel.tokens.json --out /tmp/chisel-tokens
node scripts/contrast.mjs --tokens /tmp/chisel-tokens/tokens.json
```

The token generator must exit 0. If a rule changes, add a test that fails without it, and list new rule ids in `references/audit.md` (a test checks this).

## Style

- Prose: short sentences, second person, British spelling where it is already used.
- Code: no semicolon debates, no formatter config; match the file you are editing.
- Commit messages: `area: what changed`, for example `detect: flag gradient text in SVG`.

## Security

No script should make a network request except `shot.mjs`, which loads the URL the user asked for. Do not add telemetry.
