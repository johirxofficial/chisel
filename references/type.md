# Type

Type is where most interfaces reveal that nothing was decided. Fourteen sizes, four weights, tight tracking on body text, and headings that are large because large feels designed.

Decide four roles and make everything fit them.

## The four roles

| Role | Job | Typical size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | One per screen. The message | 2–3.5rem | 400–600 | 1.0–1.1 | -0.02em to -0.03em |
| Heading | Section starts, and one per region | 1.125–1.75rem | 500–600 | 1.2–1.3 | -0.01em |
| Body | Reading text, descriptions | 0.95–1.05rem | 400 | 1.5–1.6 | 0 |
| Label | UI text, table headers, units, meta | 0.75–0.875rem | 400–500 | 1.3–1.4 | 0 to 0.02em |

Numbers, not slogans. If a view needs a fifth role, it probably needs less content.

## Measure

Body text wants 45–75 characters per line, with 60–70 ideal. Set it in `ch` so it survives font changes:

```css
.prose { max-width: 66ch; }
.caption { max-width: 40ch; }
```

Wide paragraphs are the single most common readability failure in AI-built pages, because full-width containers and 16px text produce 140-character lines. Constrain the text, not the container.

## Pairing

Two families maximum. The safest pairings:

- **One family, two roles.** A grotesque at three weights can carry a whole product. Do this unless the brand demands otherwise.
- **Display serif + neutral sans.** Serif only for the display role; sans for everything else, including headings below display.
- **Sans + mono.** Mono is for data, codes, units and timestamps, never for prose.

Avoid: two serifs, two geometric sans, a display font used for body text, and any font chosen because it is free but not because it fits the subject.

## Hierarchy without weight

Space and size do more than bold. In order of strength:

1. Position — first thing in the reading path.
2. Size — one clear jump, not three small ones.
3. Space — ownership above a heading, tightness below it.
4. Case — sentence case for structure; caps only for codes and short labels.
5. Colour — ink, then muted, then subtle. Never use accent for hierarchy.
6. Weight — last resort, two levels only.

If a heading needs bold *and* accent colour *and* uppercase *and* letter-spacing, it is competing with the focal moment.

## Numerals

Data is typography too.

- Use tabular, lining figures in tables, metrics, prices and timers: `font-variant-numeric: tabular-nums`.
- Align numbers on the decimal or on the unit, not on the left edge.
- Use a fixed-width unit at reduced size and muted colour rather than a full-size word.
- Round for display, keep precision in the tooltip or detail view. `1.2M` beats `1,203,442` in a KPI and loses in an audit log.
- Never let a number change width while it updates; reserve space.

## Loading fonts

- Self-host, or use the framework's font pipeline. No third-party font CSS at runtime.
- Subset to the scripts you actually render. A Latin-only product should not ship Cyrillic glyphs.
- Prefer one variable font over four static cuts.
- Declare `font-display: swap` for UI and `optional` for display where a flash of fallback would be worse than a late font.
- Match the fallback's metrics (`size-adjust`, `ascent-override`) so layout does not jump.
- Preload only the face used above the fold, and only one.

## Case and punctuation

- Sentence case for headings, labels and buttons. Title Case Everywhere reads as a landing page template.
- One case rule for units (`kWh`, `kg`, `GB`), applied consistently, including in tables.
- No emoji as punctuation or bullets.
- Use real punctuation: en dash for ranges, proper quotes where the language requires them, a non-breaking space before units.
- Avoid all-caps for anything longer than four words.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| Page feels shouty | Display used more than once, or every heading bold | One display per screen; headings at heading size |
| Page feels flat | All text the same size and colour | One size jump and one colour step, used consistently |
| Text hard to scan | Long measure and no vertical rhythm | 66ch measure, `space-5` between paragraphs, `space-2` inside |
| Table looks noisy | Proportional numerals, left-aligned values, visible grid | Tabular numerals, right-aligned values, horizontal rules only |
| Headings feel generic | Default `text-4xl font-bold` | Set size, weight, tracking and space together from the scale |
| Body looks grey and tired | Muted ink used for body | Muted is for secondary text only; body uses ink |

## Type gate

Before leaving this pass:

- Four roles, two weights, one scale.
- Every line of body text between 45 and 75 characters.
- Greyscale screenshot still shows clear hierarchy.
- Numbers align in every table and metric row.
- No uppercase, letter-spaced label appears more than once per screen.
- Fonts load without visible reflow at 375px and 1440px.
