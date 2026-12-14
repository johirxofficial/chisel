# Motion

Motion is not a style layer. It is feedback about causality: what changed, where it came from, and whether the system is alive.

Most generated interfaces have motion in the wrong places — everything scales on hover, everything fades in on scroll, and nothing responds meaningfully to a state change.

## Three jobs, nothing else

| Job | Example | Duration |
| --- | --- | --- |
| **Confirm** | Button press, toggle flip, row saved | 100–140ms |
| **Explain continuity** | Panel expanding, item moving between columns, sheet rising | 180–260ms |
| **Direct attention** | A changed value, a new error, a completed long task | 240–320ms, once |

Anything that does not fit these three is decoration. Delete it.

## Tokens

```css
--dur-1: 100ms;   /* press, hover */
--dur-2: 160ms;   /* small state changes */
--dur-3: 240ms;   /* surfaces, sheets */
--dur-4: 320ms;   /* larger transitions, one-shot emphasis */

--ease-out:    cubic-bezier(0.2, 0.7, 0.2, 1);   /* things entering */
--ease-in-out: cubic-bezier(0.45, 0, 0.2, 1);   /* things moving */
```

Avoid `linear` except for progress and continuous rotation. Avoid bounce and elastic curves unless the product's character is playful and it is used once.

## What to animate

- Position and size changes caused by the user: a row leaving a list, a panel opening.
- Colour and opacity for feedback: press, hover, focus, save.
- Progress for waits over 400ms.
- Entrance for content that arrives from outside the viewport, once, short.

## What not to animate

- Every card on hover. Scale on hover is a tell.
- Text colour on hover in a list of twenty rows, staggered.
- Scroll-triggered reveals for content already on screen. It delays reading.
- Parallax and scroll hijacking.
- Autoplay carousels. If content is worth showing, show it.
- Infinite ambient loops behind content.
- Type that fades in letter by letter.
- Anything longer than 400ms for a response to a click.

## Reduced motion

Every non-essential motion must disappear under `prefers-reduced-motion: reduce`. That is not a smaller duration; it is no movement.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Keep essential state indication: a saved row still needs a visible confirmation, just not a sliding one.

## Perceived speed

Motion cannot fix a slow interface, but it can hide honest work.

- Under 100ms: no indicator.
- 100–400ms: no indicator, maybe an optimistic state.
- 400ms–2s: inline progress or skeleton.
- Over 2s: progress with a sentence, a way to keep working, and a result notice when done.
- Never a full-page blocking spinner for a partial update.

## Performance rules

- Animate `transform` and `opacity` only. Never animate layout properties.
- No animating `box-shadow`, `filter: blur()` or `backdrop-filter` on large surfaces.
- Use `will-change` sparingly and remove it after the transition.
- One transition per element. Two competing transitions read as lag.
- Do not run animations while the user is typing or scrolling.

## Motion gate

- Every animation answers one of the three jobs.
- Durations come from the four tokens.
- No hover-scale on cards or buttons.
- Reduced-motion path tested and still understandable.
- Nothing animates on page load except one deliberate focal entrance.
- No animation longer than 400ms in response to input.
- No scroll-jacking, no autoplay.
