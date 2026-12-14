# Space and layout

Spacing is the cheapest signal of intent and the first thing a model improvises. Layout is what survives when the styling is removed.

Get the skeleton right before choosing a colour.

## Rhythm

One scale, repeated. Two rules cover most screens:

- **Between groups, more than within.** The gap above a heading is larger than the gap below it, so the heading belongs to what follows.
- **Repeat, do not average.** If sections use `space-7` above, every section uses it. Nothing "needs a bit more room" without a reason you can name.

A practical default ladder:

| Relationship | Space |
| --- | --- |
| Label to its value | 1–2 |
| Icon to its label | 2 |
| Inside a control | 2–3 |
| Between controls in a form | 4–5 |
| Between cards in a grid | 4–5 |
| Inside a panel | 5–6 |
| Between page regions | 7–9 |
| Above the footer, below the hero | 9 |

## Containers and measure

| Container | Width | Use |
| --- | --- | --- |
| Reading | 60–72ch | Articles, long descriptions, settings prose |
| Standard | 64–72rem | Marketing and app content |
| Wide | 80–90rem | Data-dense dashboards and tables |
| Full bleed | 100% | Media, maps, canvases only |

Page gutters come from the scale and grow with the viewport: 16px under 480px, 24px under 1024px, 32–48px above. Every region shares the same gutter; a header inset differently from the grid is a finding.

## Grids that say something

A 12-column grid is a tool, not a look. Use it to create deliberate weight:

- **8/4 or 7/5** for a hero with a clear primary and secondary.
- **4+8** when the sidebar is navigation and the content is the reading.
- **3+6+3** for a document with marginal notes.
- **2+2+2+2+2+2** never, unless the content is genuinely six equal things.

For card collections, decide whether the items are equal. If they are not, use a lead item with a different size and let the rest form a smaller rhythm.

## Density

Density is a product decision, not a style preference.

| Mode | Row height | Padding | Use |
| --- | --- | --- | --- |
| Comfortable | 56–64px | 16–24px | Consumer, onboarding, settings |
| Compact | 40–44px | 8–12px | Operations, tables, repeated scanning |
| Dense | 32–36px | 4–8px | Trading, logs, pro tools |

Pick one per surface and keep it. Mixed density in the same table reads as an accident.

## Vertical rhythm check

Scroll the page at 25% zoom. Look at the gaps, not the content. You should see three or four distinct distances, repeating. If you see six or more, the page is drifting.

## Responsive structure

Design the narrowest useful version first, then add. Do not shrink the desktop layout.

- **320–479** — one column. Full-width controls. Tables become stacked key–value rows or horizontal scroll with a sticky first column.
- **480–767** — one column with wider gutters. Two-up only for small repeated items.
- **768–1023** — two columns or a narrow sidebar. Navigation can become persistent.
- **1024+** — the full grid. Sidebars appear.
- **1440+** — cap the content width. Do not stretch lines to fill the monitor.

Order follows meaning. Never reorder with CSS in a way that breaks the DOM reading order.

## Tables and data surfaces

- Right-align numbers, left-align text, centre nothing except icons and very short status.
- Header row: labels in the label role, muted ink, one rule below.
- Rows: horizontal rules only, or zebra at 3–4% tint. Never both.
- Column priority: decide which columns disappear first when narrow, and which never disappear.
- Sticky header for anything over 20 rows; sticky first column for anything wider than the viewport.
- Row height matches the density mode of the surface.
- Empty, loading and error states are part of the table, not a separate page.

## Charts as layout

A chart occupies a measured box, not whatever is left. Reserve:

- a title and one-line takeaway above,
- a y-axis label or unit,
- the plot,
- a source or time window below.

Axis labels are part of the type system. Gridlines are one step off the surface. One accent, used for the series that matters; everything else is neutral.

## Layout gate

- Grid, gutters, and container widths chosen and documented.
- Three or four spacing distances repeating across the page.
- No horizontal scroll at 320px.
- Reading order in the DOM matches visual order.
- Density mode chosen per surface.
- Every region aligns to the same grid lines.
- Nothing overlaps at 200% zoom or with a 200% text size.
