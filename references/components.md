# Chrome

Chrome is everything that is not content: navigation, buttons, inputs, cards, tables, dialogs, notices. It should be almost invisible and completely predictable.

If a user notices a button's styling before its label, the button is wrong.

## One vocabulary

Before styling anything, inventory what exists. Most AI-built screens have five button styles, three input styles, and two card styles that were invented at different moments.

Write the inventory, decide the minimum set, and delete the rest. A typical minimum:

- Buttons: primary, secondary, quiet (text), destructive.
- Inputs: text, select, checkbox/radio, toggle.
- Surfaces: panel, popover, modal.
- Navigation: persistent rail or bar, breadcrumb.
- Feedback: inline notice, toast, empty state, skeleton.

Anything not on the list is a variant, not a new component.

## Buttons

| Variant | Fill | Border | Text | Use |
| --- | --- | --- | --- | --- |
| Primary | Accent | none | Accent ink | The one action that moves the task forward |
| Secondary | Surface | Border | Ink | Supported, reversible actions |
| Quiet | none | none | Ink muted → ink on hover | Dismiss, cancel, tertiary links |
| Destructive | Danger | none | Light ink, measured at 4.5:1 on the danger fill | Permanent loss; always confirmed inline |

Rules:

- One primary per view or per form. Two primaries means no primary.
- Height from the density mode: 44px comfortable, 36px compact, 32px dense. Never below 32 with a mouse, and 44px under `@media (pointer: coarse)` whatever the density. If a visible control is smaller than its target, grow the hit area with padding or a pseudo-element, not the look.
- Padding is horizontal only; height comes from the density mode.
- Label is a verb plus an object: "Send invoice", "Save changes", "Delete 3 records".
- Fixed minimum width so a label change does not resize the row.
- Loading state keeps the label's width; replace the text with a spinner and progress word, or disable and dim.
- Disabled means "not available now", not "you may not". If the reason is not obvious, explain it nearby.
- Never put an icon in every button. Icons only when the action is universally understood and space is tight.

## Inputs

- Visible label above the field, always. Placeholder is an example, never the name.
- One border, one radius, one focus treatment across the app.
- Height matches the density mode; min 44px comfortable.
- Error state: border plus icon plus message below. Never colour alone.
- Helper text sits between label and field, or below, but in one consistent place.
- Group related fields with a legend, and use `fieldset` so screen readers get the grouping.
- Autocomplete, `inputmode` and correct `type` are part of the design, not an optimisation.
- Never validate on every keystroke for a field the user is still typing. Validate on blur or submit.
- Long values truncate with a way to see the whole value; do not let them widen the layout.

## Navigation

- Persistent navigation shows the product's shape: where am I, where else can I go.
- Current location is marked by a rule, a background step, or weight — not by accent colour alone.
- Label every icon-only control with accessible text and a tooltip.
- More than seven top-level items means the structure is unresolved; group them.
- On narrow screens, keep the primary destinations visible if there are three or fewer; otherwise use one menu, not a menu plus a bottom bar plus a floating action.
- Breadcrumbs for hierarchy, not for steps in a flow.

## Cards, panels, lists

The most overused container in generated UI. Decide with one question: **is the item a unit of content or a row in a set?**

- Unit of content, heterogeneous, self-contained → panel with a border, its own padding, and a title.
- Row in a set, homogeneous, compared → list or table with rules. No cards.
- Navigation or shortcut → tile with an icon and a label, only if the icons are meaningful.
- Marketing feature → probably a paragraph with a rule, not a card.

If every block is elevated, nothing is. Border first, shadow last.

## Tables

Covered in `space-layout.md`. The chrome rules: one header treatment, one row treatment, no vertical borders, no zebra plus borders, and status shown with a label plus shape, not a coloured dot alone.

## Dialogs and sheets

- Modal only for a decision that must interrupt: destructive confirmation, blocking error, short focused task.
- Title states the question, body states the consequence, buttons name the outcomes.
- Focus moves into the dialog, is trapped, and returns to the trigger on close.
- Escape closes unless the dialog is a blocking confirmation.
- On mobile, a sheet from the bottom is often better than a centred dialog.
- Never stack dialogs. Never open a dialog from a dialog.

## Feedback

| Situation | Use |
| --- | --- |
| Action succeeded, nothing to inspect | Inline confirmation where the action happened, or a brief toast |
| Action failed | Inline notice at the point of failure, persistent until resolved |
| Background job started | Inline status with progress and a way to leave the page |
| Destructive action | Inline confirm or dialog before the action, undo afterwards |
| Empty state | A designed region: what belongs here, why it is empty, one action |
| Loading, known shape | Skeleton matching the final layout |
| Loading, unknown duration | Progress with a sentence, not an indeterminate spinner alone |
| Partial failure | Say what worked and what did not, with the failed item identified |

Toasts are supplements, never the only record. Anything that matters gets a place in the page.

## States matrix

Every interactive component needs all of these designed before the pass is finished:

```text
default · hover · focus-visible · active · disabled
loading · error · empty · partial · overflow · read-only
```

If a state is missing, the component is unfinished. If two states look identical, one of them is wrong.

## Icons

- One family, one stroke weight, one optical size grid (16/20/24).
- Icons support labels; they do not replace them, except for universally understood controls with an accessible name.
- Align icons optically, not by bounding box.
- Never mix filled, stroked and emoji icons in the same screen.
- Do not use an icon for decoration. Decorative icons are the fastest way to look like a template.

## Chrome gate

- One button set, one input style, one container decision.
- Every state in the matrix exists and is visually distinct.
- Focus visible on every control, with 3:1 contrast.
- Pointer targets ≥ 44px on touch, ≥ 44px comfortable and ≥ 32px dense with a mouse.
- Focus rings are not clipped: a container with `overflow: hidden` needs `outline-offset: -2px` on its focusable children.
- Nothing glows, blurs, or lifts without a job.
- Labels name real objects and actions.
- Keyboard alone can reach and operate everything.
