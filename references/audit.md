# Audit

An audit is a list of facts with addresses, not a mood. Work in four sweeps: composition, then type and colour, then behaviour and states, then words. Write one line per finding in the table from `report.md`.

If something looks wrong and you cannot name why, it usually belongs to one of these: no focal point, competing weights, spacing that does not repeat, or a control without a state.

## Sweep 1 — composition

| Tell | Why it reads as generated | Fix |
| --- | --- | --- |
| Every block is a card with a shadow | Containers became decoration; the page looks like a component demo | Use spacing and alignment to group. Card only when the item is genuinely a unit of content |
| Three equal columns of features | The default page skeleton in training data | Change the count, the widths and the emphasis. One large item, two small, or a list with rules |
| Everything centred | Centers are safe, so models default to them | Left-align body content; centre only short, self-contained statements |
| Hero occupies most of the first screen with a headline, subhead, two buttons and a logo row | The template's first section | Decide what the first screen must prove. Often it is the product itself |
| Symmetric 50/50 hero split on every page | No content reason for the ratio | Choose the ratio from content weight, e.g. 7/5 or 8/4 |
| Illusion of depth: floating glass panels over a gradient | Depth without a light source | Flat surfaces and borders, or one consistent elevation scale |
| Nine sections of equal importance | No editing happened | Establish one primary, two secondary, rest as links |
| Fake dashboard inside a hero | Preview that cannot be true | Show the real product or a labelled sample |

## Sweep 2 — type and colour

| Tell | Fix |
| --- | --- |
| Gradient text, especially violet to pink | One solid ink colour. Emphasis comes from size, weight and position |
| Uppercase tracked eyebrow over every heading | Remove, or use one eyebrow max on the page and only if it carries a category |
| Four or more font sizes per view | Reduce to a scale of three or four roles: display, heading, body, label |
| Font sizes set in arbitrary pixels (`17px`, `23px`) | Use scale steps, or a fluid clamp tied to two known ends |
| Weight used as hierarchy instead of size and space | Two weights: regular and one emphasis. Fix hierarchy with space |
| Low-contrast grey body text (`#888` on white) | Darken until 4.5:1. Muted text still has to be readable |
| Purple-to-blue gradient buttons | Solid accent, or ink. State changes come from tone, not hue shifts |
| Glow around active elements | Border, inner shadow, or a single offset shadow |
| Decorative radial bloom behind content | Remove, or make it a deliberate scene with a subject |
| Six different border radii | Two radii: one for controls, one for surfaces |
| Shadows on every layer | One elevation for floating things, borders for everything else |
| Rainbow categorical palette in a chart | One hue with lightness steps, or a deliberate two-tone scheme |
| Accent colour on icons, borders, badges, links and buttons at once | Budget: three accent uses per view, chosen by importance |
| Pure white and pure black | Tint both toward the product hue |

## Sweep 3 — behaviour and states

| Tell | Fix |
| --- | --- |
| No visible focus ring, or `outline: none` | `:focus-visible` with a 2px ring offset 2px, contrast ≥ 3:1 against both sides |
| Hover-only affordances | Every hover effect has a focus and a touch equivalent |
| Buttons with no disabled, loading or error state | Design the full set before shipping the component |
| Empty list renders blank space | Designed empty state: what this is, why it is empty, one action |
| Spinner with no context | Skeletons for known shapes, progress text for waits over two seconds |
| Placeholder used as a label | Visible label always; placeholder is an example, never the name |
| Toast as the only confirmation for a destructive action | Inline confirmation, undo where possible, toast as supplement |
| Modal for a single field | Inline editing or a sheet; reserve modals for decisions that interrupt |
| Table with no empty, loading or overflow treatment | Column priorities, truncation with full value available, sticky header |
| Counts and dates in proportional figures | Tabular numerals wherever values are compared |
| Content jumps while images or fonts load | Reserve aspect ratio and space; use `font-display` deliberately |

## Sweep 4 — words

| Tell | Fix |
| --- | --- |
| "Seamlessly", "effortless", "unleash", "elevate", "revolutionize", "supercharge" | Replace with the plain verb the user would say |
| "AI-powered" as the value proposition | Say what the thing does, then the mechanism if it matters |
| Exclamation marks in system copy | Remove |
| "Oops!", "Whoops!", "Uh oh" on errors | State the failure and the next step |
| Buttons labelled "Submit", "Continue", "Get started" without an object | Name the outcome: "Send invoice", "Start survey" |
| Fake precision: "99.9% uptime", "10x faster" | Remove unless measured and sourced |
| Lorem ipsum, "Acme", "John Doe" | Real-shaped, labelled sample data |
| Sentence-case inconsistency | One case rule for headings and one for labels, applied everywhere |
| Error copy with no cause | What happened, why if known, what to do now |

## Severity

Assign by consequence, not by taste.

- **P0** — the screen cannot be used or understood: contrast below 3:1 for text, invisible focus, clipped content, horizontal scroll at 320px, colour-only status, a primary action that is ambiguous, a form that loses data.
- **P1** — the screen reads as machine-made: any composition, type or colour tell above that affects the whole view, invented content, missing states for a common path.
- **P2** — local craft debt: one inconsistent radius, one arbitrary margin, a numeral that does not align, a hover that is louder than its content.

## Judgement checks the scanner cannot do

Look at the screen in greyscale. The focal moment should be obvious and everything else should step back. If nothing is obvious, there is no direction. If everything is obvious, there is no hierarchy.

Cover the copy. Does the layout alone tell you what kind of product this is? If not, the composition is generic regardless of styling.

Ask what would break if the product changed its name. A screen with no product-specific artefact in it is still a template.

## What is not a finding

- A dense interface that is dense for a reason, such as a trading terminal or an operations console.
- A bold colour used deliberately and once.
- Type that is large because it is the message.
- A flat, borderless design with excellent rhythm.
- Deliberate asymmetry, brutalist rawness, or decorative excess that is clearly authored and consistent.

Do not chisel character out of a screen. The target is intent, not minimalism.

## What the scanner covers

`scripts/detect.mjs` spells the mechanical tells as text. Each rule has a severity and a fix; the rest of this file is for what it cannot see. The ids below are what appears in its output.

| Rule | Sev | Sweep | Tell |
| --- | --- | --- | --- |
| `gradient-text` | P1 | type and colour | Gradient-filled text |
| `gradient-accent` | P1 | type and colour | Tailwind accent gradient fill |
| `gradient-purple-css` | P1 | type and colour | Violet gradient in CSS |
| `gradient-decor` | P2 | type and colour | Two or more gradients in one file |
| `glow-text` | P1 | type and colour | Glowing text shadow |
| `eyebrow-css` | P1 | type and colour | Tracked uppercase label in CSS |
| `eyebrow` | P1 | type and colour | Tracked uppercase eyebrow in utility classes |
| `purple-default` | P1 | type and colour | Violet or indigo default palette |
| `glow` | P1 | type and colour | Glow shadow |
| `blur-blob` | P1 | composition | Decorative blur blob |
| `glass` | P1 | composition | Glassmorphism surface |
| `emoji-icon` | P1 | composition | Emoji used as iconography |
| `sparkle-badge` | P1 | composition | Sparkle or rocket badge |
| `rounded-overuse` | P2 | type and colour | Many large or full radii |
| `shadow-overuse` | P2 | composition | Shadow on many elements |
| `pure-black-white` | P2 | type and colour | Pure black or white |
| `arbitrary-space` | P2 | composition | Arbitrary spacing value |
| `arbitrary-colour` | P2 | type and colour | Hard-coded colours in components |
| `tiny-text` | P2 | type and colour | Text under 12px |
| `font-cdn` | P2 | type and colour | Third-party font host |
| `transition-all` | P1 | behaviour | `transition: all` |
| `hover-scale` | P1 | behaviour | Hover scaling, utility or CSS |
| `pulse` | P1 | behaviour | Pulsing content |
| `autoplay` | P2 | behaviour | Autoplaying media or carousels |
| `outline-none` | P0 | behaviour | Outline removed without a focus replacement |
| `clickable-div` | P1 | behaviour | Click handler on a non-interactive element |
| `img-alt` | P1 | behaviour | Image without alt text |
| `zoom-lock` | P0 | behaviour | Viewport blocks zoom |
| `important` | P2 | behaviour | `!important` as styling |
| `zindex-bomb` | P2 | behaviour | Z-index escalation |
| `placeholder-data` | P1 | words | Lorem ipsum, Acme, John Doe |
| `marketing-filler` | P1 | words | Generated marketing words |
| `exclamation` | P2 | words | Exclamation mark in UI copy |

A clean scan means these are absent, not that the screen is good. `outline-none` is excused only by a visible focus style in the same file: a ring, border, shadow, background, underline or a non-zero outline applied on `:focus`, `:focus-visible` or `:focus-within`. Naming `:focus-visible` without a style — `focus-visible:outline-none`, `:focus-visible { outline: none }`, `focus-visible:ring-0` — is still a finding.
