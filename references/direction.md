# Direction

A direction is a decision, not a mood board. It answers one question: what should this screen feel like it was made of?

Derive it from the subject, not from design trends. Two products can share a palette and still look nothing alike, because one is about soil samples and the other about invoices.

## Interrogate the product

Answer these before choosing anything visual. If you cannot answer one, ask the user or read their site, docs or code.

1. **What is the object?** The thing on screen — a shipment, a waveform, a patient, a lease. Its physical properties suggest material, weight and colour.
2. **Who handles it?** A technician at 3am with gloves, a founder skimming on a phone, a reviewer comparing forty rows. Their conditions set density, contrast and target size.
3. **What is the unit of work?** One record, one chart, one long document, one decision. The unit determines the page's centre of gravity.
4. **What is the emotional temperature?** Urgent, clinical, warm, ceremonial, playful. Choose one; two is a muddle.
5. **What must never be true?** The competitor's look, a style the brand already rejected, a cliché of the category.

Write the answers in the user's words, not design words. "Wet, cold, salt on everything" is more useful than "maritime-inspired minimalism".

## Choose a character

Pick from these four, or write a fifth if the product demands it. Each implies a palette temperature, a type temperament, a surface treatment and a motion speed. Do not mix more than two.

| Archetype | Reads as | Palette | Type | Surfaces | Motion |
| --- | --- | --- | --- | --- | --- |
| **Editorial** | Considered, human, published | Warm paper neutrals, one ink accent, generous margins | Serif display, neutral sans for UI, tight measure | Flat, rules instead of cards | Slow, few, page-like |
| **Instrument** | Precise, technical, trustworthy | Cool greys, one signal colour, dark capable | Grotesque sans, tabular numerals, small caps for units | Dense, bordered, grid-aligned | Instant, mechanical, no bounce |
| **Material** | Physical, tactile, honest | Earth and oxidation, high texture tolerance | Humanist sans or slab, large sizes | Photographic, edges over shadows | Weighted, eased, slight overshoot |
| **Graphic** | Bold, cultural, confident | Two-colour clash on a neutral, flat fields | High-contrast display, oversized scale | Big blocks, hard edges, no blur | Cut, not faded |

The most common failure is choosing **Editorial** for everything, because it photographs well. A monitoring tool that reads like a magazine is as wrong as a bakery that reads like a terminal.

## Build the palette from one fact

Start from a single hue justified by the subject: oxidised copper for a hardware tool, chlorophyll for a plant service, sodium light for night logistics, blueprint blue for an engineering archive.

Then:

- Make neutrals by tinting grey toward that hue at OKLCH chroma 0.004–0.02, barely visible alone and obvious next to pure grey. Warm neutrals for editorial and material, cool for instrument.
- Give the accent one job: the focal moment, the primary action, or state. Decide which, in writing.
- Add a second signal colour only if the product has a second genuine binary (paid/unpaid, safe/unsafe). Otherwise use lightness, shape or position.
- Do not add a gradient unless it describes physical light. If it does, keep the stops in one hue family.

## Pick the focal moment

Every screen gets exactly one element that earns colour, detail and size. The rest is support. Candidates, in rough order of strength:

1. **The product itself**, shown truthfully at working size — a real table with plausible data, a real chart, a real document.
2. **A rendered object** with weight and light — the physical thing the product is about.
3. **A data artefact** — one chart, map, timeline or diagram that carries the page's meaning.
4. **A type object** — one oversized number, phrase or specimen where type is the image.
5. **A scene** — a photograph or generated image that places the product in its world.

Never a glossy abstract blob, a floating 3D cube, or a screenshot inside a browser chrome inside a laptop inside a gradient.

The focal moment has a budget: it may use the accent, it may break the grid once, and it should still work at 50% size. If it needs a caption to explain itself, it is decoration.

## Name the signature detail

One small, repeatable decision that appears on more than one screen and could be recognised without the logo. Examples:

- Rules that extend past the content edge and stop at a fixed margin.
- Section labels set as small numerals in a fixed-width column, like clause numbers.
- A single hairline that changes weight to mark the active region.
- Data labels always outside the plot, aligned to the axis, never floating.
- Buttons that keep their exact height while their label changes length.
- A monospaced unit that sits a half-step lower than its value.

The signature must be cheap to repeat and must never fight the focal moment.

## Write it down

Six lines. If a line needs a paragraph, the decision is not made yet.

```text
Subject:      coastal survey records for restoration crews
Character:    exact, weathered, calm
Palette:      oxidised teal accent on sand-tinted neutrals; each site gets one signal
Type:         humanist sans for UI, tabular numerals for readings
Focal moment: the salinity trace across the current survey window
Signature:    site codes set in a fixed narrow column, always monospaced
```

Show those lines with the audit and get agreement before building.

## Direction smells

- The direction could describe any SaaS product. It is not a direction.
- It names a trend instead of the product: "brutalist", "glassmorphic", "Swiss", "AI-native".
- It requires more than two fonts, more than three colours, or a custom illustration on every screen.
- It depends on an image you cannot source, license or render.
- It conflicts with the product's own brand and nobody noticed.
- It only works on a large screen, in light mode, with short content.

## When the product already has a brand

Do not invent a new one. Read the existing logo, palette, type and tone, then describe them precisely and fix the craft around them. A rebrand is a separate decision that belongs to the user; a Chisel run inside someone's product is not the place for it.

If the existing brand is genuinely the source of the problem — for example an unreadable accent or four competing typefaces — put the observation in the report as a finding with evidence, and propose the smallest change that solves it.
