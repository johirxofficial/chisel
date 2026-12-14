# Visuals

The screen needs one thing worth looking at. Everything else is support. If the only visual is a gradient, the screen has no subject.

## Pick the artefact, not the decoration

Ranked by how much they say about the product:

1. **The product at working size.** A real table, document, editor or chart with plausible data. Strongest and cheapest. Most dashboards need nothing else.
2. **A data artefact.** One well-made chart, map, timeline or diagram where the shape carries meaning.
3. **A rendered object.** The physical thing the product concerns: a component, a plant, a machine part, a garment.
4. **A scene.** A photograph or carefully briefed image that locates the product in its world.
5. **Type as image.** One number or phrase set so large it becomes the visual.

Weak substitutes to delete: abstract blobs, floating glass cards, 3D cubes, isometric servers, glowing orbs, a screenshot inside a laptop inside a gradient.

## Charts

Charts are the most common focal moment, and the most commonly ruined.

- **One message per chart.** Write the takeaway as the chart's title, in plain words.
- **No 3D, no exploded slices, no rainbow series.** Two series max on one accent scale.
- **Label directly.** Put series names at the end of their lines instead of a legend that forces eye travel.
- **Axis restraint.** Horizontal gridlines only, one step off the surface. Drop the y-axis line. Four or five ticks.
- **Start at zero for bars.** Lines may crop, but say so.
- **Units in the title or axis label**, once.
- **Emphasise one series.** The rest are neutral, thinner, or faded.
- **Annotation beats explanation.** A single note at the point that matters.
- **Reserve space for the empty state.** No data sits in the same box with a sentence, not a collapsed container.

For dashboards, give one chart twice the space of the others. Equal charts mean no priority.

## Images

- Source: real product photography, real screenshots, or a licensed stock image that is not the generic "team around a laptop".
- Format: AVIF or WebP with a JPEG fallback. Never a 4 MB PNG in a hero.
- Sizes: `srcset` at 1x and 2x for the rendered box. No image shipped larger than its largest render.
- Aspect ratio reserved in CSS so nothing shifts on load.
- Meaningful images get alt text describing the content, not the file name. Decorative images get `alt=""`.
- Photographs should share a treatment: one grade, one crop ratio, one subject distance. A mosaic of five stock photos in five styles is a tell.
- Do not tint a photo with the accent unless the whole system does it.

## Generated imagery

If the product needs a scene you cannot source, generate it deliberately. Show the prompt to the user and ask before any paid call.

Brief structure:

```text
Subject:      one object or scene, named physically
Material:     what it is made of, how it wears
Light:        direction, hardness, colour temperature
Camera:       lens, distance, angle, depth of field
Composition:  where the subject sits, what space is left empty
Style:        photography or rendering, never "abstract 3D"
Avoid:        text, logos, faces, glossy plastic, neon, bloom
```

A usable prompt is specific about physics and empty about mood. "Weathered brass depth gauge on wet slate, low side light, 50mm, space at top right" works. "Futuristic technology background" produces the thing you are trying to remove.

Check the result at 50% size and in greyscale. If it reads as a blur, discard it.

## Icons

- One family. Stroke icons at 1.5–2px, or filled icons, not both.
- Sizes from a 16/20/24 grid, aligned optically.
- Icons carry meaning, not decoration. An icon next to every heading is filler.
- Icon-only controls need an accessible name and a tooltip.
- Never emoji as an icon set. Emoji render differently per platform and read as placeholder.
- Draw the few custom icons you need on the same grid and stroke as the set.

## Asset budget

For a static preview or a landing page:

| Asset | Budget |
| --- | --- |
| Hero image | ≤ 250 KB at 2x |
| Total images above the fold | ≤ 400 KB |
| Total page weight | ≤ 500 KB for HTML+CSS+images of a preview |
| Fonts | ≤ 2 families, ≤ 120 KB total, subset |
| JS | None required for a static preview |

If the visual cannot fit, it is the wrong visual, not a reason to ship a heavier page.

## Visual gate

- Exactly one focal moment, identifiable in a greyscale screenshot.
- It works at 50% size.
- It is the product, its data, or its material — not an abstract shape.
- Charts have a written takeaway, direct labels and one accent series.
- Images share a grade and crop language, and fit the budget.
- Icons come from one set at one weight.
- Nothing appears solely because it looked good in isolation.
