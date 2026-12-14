# Words

Most AI-written interfaces say nothing. Every label could belong to any product, every error apologises without explaining, and every marketing line promises a feeling instead of describing a mechanism.

Copy is the fastest way to make a screen specific again, and it costs nothing.

## Find the voice, do not invent one

Read whatever the product already writes: docs, emails, support replies, the changelog. Note three things: how they address the reader, how formal the verbs are, and whether they use contractions.

Match that. If the product has no voice yet, default to plain, direct, and slightly dry. That reads as competent in every category.

## Rules

1. **Name the object.** "Send invoice", "Pause survey", "Export 42 rows". Not "Submit", "Continue", "Go".
2. **Sentence case** everywhere except proper nouns and short codes.
3. **Verbs in buttons, nouns in navigation.** A button does something; a nav item names a place.
4. **Numbers with units and a range.** "1.2 GB of 5 GB" not "storage used". Round in summaries, keep precision on demand.
5. **Say the state, then the next step.** "Import failed: row 12 has no date. Fix the row or skip it."
6. **No apology without information.** Drop "Oops" and "Sorry". Keep the cause.
7. **One idea per sentence**, under 20 words.
8. **No exclamation marks** in product copy. None.
9. **Do not stack adverbs.** "Quickly and easily" is a smell.
10. **Write the empty state as an invitation**, not an apology: what this area holds and the one action that fills it.

## Banned vocabulary

These words signal generated marketing copy. Replace each with the plain mechanism.

`seamless` · `effortless` · `unleash` · `elevate` · `empower` · `revolutionize` · `supercharge` · `game-changing` · `cutting-edge` · `next-generation` · `state-of-the-art` · `robust` · `powerful` · `intuitive` · `delightful` · `AI-powered` · `smart` (as a feature name) · `solutions` · `platform` (when "app" or "tool" is true) · `journey` · `ecosystem` · `synergy` · `leverage` · `utilize` · `best-in-class` · `world-class` · `trusted by` (without real names)

Also: "New ✨", "Coming soon 🚀", "100% free", "No credit card required" as the primary message.

## Anatomy of the important strings

**Page title.** The object and its state. "Invoices · March", not "Dashboard".

**Empty state.**

```text
Heading:   No surveys yet
Body:       Surveys you record in the field appear here, newest first.
Action:     Record a survey
```

**Error.** Cause, scope, action. No blame, no cheer.

```text
Import stopped at row 12
The date column is empty for that row. Add a date and import again,
or skip the row to continue.
[Skip row]  [Add date]
```

**Destructive confirmation.** Name the object and the count. State what cannot be undone.

```text
Delete 3 surveys?
Records and photos from 12–14 March will be removed permanently.
[Delete 3 surveys]  [Keep them]
```

**Loading.** Say what is happening and how long, if known. "Loading March invoices…" beats a spinner.

**Success.** Confirm the outcome, not the click. "Invoice sent to 4 recipients" beats "Success!".

**Permission.** Say what access is needed and why. "Chisel needs access to your calendar to place surveys on the right day." Not "Please grant permissions to continue."

## Headlines

A product headline has one job: tell a stranger what this is, for whom, and what changes. Three working shapes:

- **Object + outcome.** "Field surveys that survive bad weather."
- **Specific claim.** "Every reading time-stamped to the second."
- **Contrarian clarity.** "A CRM that does not need a consultant."

Failing shapes: a metaphor with no object, a question the user did not ask, a two-line stack of abstract nouns, or the product name used as a verb in a sentence about nothing.

## Microcopy inventory

Sweep every string in the screen. Most are wrong.

| Where | Replace | With |
| --- | --- | --- |
| Button | Get started | Create your first survey |
| Field label | Name | Site name |
| Placeholder | Enter text | e.g. North Jetty |
| Table header | Value | Salinity (ppt) |
| Badge | Active | Running since 06:12 |
| Toggle | Enable notifications | Email me when a survey syncs |
| Nav | Home | Surveys |
| Footer | © 2026 Company. All rights reserved. | © 2026 Tidepool · Status · Data policy |

## Numbers and data labels

- Units in the header or after the value, in the label role: `Salinity · ppt`.
- One decimal where precision matters, none where it does not.
- Dates in the reader's format; never `03/04/26` where both meanings are possible.
- Ranges with an en dash: `12–14 March`.
- Percentages need a base: "38% of 120 surveys", not "38%".
- Avoid fake precision. `99.9% uptime` without a source is a lie.

## Internationalisation-safe writing

- No string concatenation. Use full sentences with placeholders: `"{count} rows imported"`.
- No text baked into images or icons.
- Allow 40% expansion. German and Finnish run long.
- No idioms, sports metaphors or culture-specific humour in critical paths.
- Do not rely on capitalisation for meaning; some scripts have none.
- Plural forms are language rules, not `count > 1`.

## Copy gate

- No banned word remains anywhere in touched files.
- Every button names an action and an object.
- Every error has a cause and a next step.
- Every empty state explains the area and offers one action.
- No sentence could be pasted into a competitor's product unchanged.
- Sample data is plausible, labelled, and specific to the domain.
