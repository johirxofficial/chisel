# Platforms

The method is the same everywhere. The plumbing changes. Read the section for the stack in front of you, then go back to the passes.

## Tailwind CSS

Tailwind makes it easy to write decisions inline, which is exactly how a screen ends up with fourteen sizes and nine greys.

- Define tokens once in `@theme` (v4) or `theme.extend` (v3), using role names from `references/tokens.md`.
- Delete the stock shades from use. If `indigo-500` is still reachable, someone will reach for it.
- Prefer the spacing scale over arbitrary values. `p-[18px]` is a finding.
- Do not use `bg-gradient-*`, `bg-clip-text`, `backdrop-blur-*` or `shadow-[0_0_*]` as decoration.
- Compose classes with a helper (`cn`) so conditional states stay readable, not with 40-class ceilings.
- Use `focus-visible:` variants rather than removing outlines.
- Dark mode: use the class/attribute strategy with derived tokens, not `dark:` variants sprinkled per component. One token file, two schemes.

```css
@import "tailwindcss";
@import "./tokens.css";
@import "./theme.css";
```

## React and Next.js

- Fonts through `next/font` (self-hosted, subset, `display: swap`). No `<link>` to a font CDN.
- Images through `next/image` with explicit sizes and an aspect ratio; never a raw `<img>` for a hero.
- Keep tokens in CSS, not in a JS theme object that duplicates them.
- Client components only where interaction demands it. A design pass should not turn server pages into client pages.
- Do not introduce a component library mid-pass. If one exists, restyle its primitives with tokens.
- Check hydration-visible layout at 320px; the server render should not flash a desktop layout.

## Plain HTML and CSS

The cleanest place to do a full rebuild, and the best way to prove a direction before touching a codebase.

- Immutable CSS. Rework the token block, then the layout, then components.
- Logical properties everywhere (`margin-inline`, `inset-inline`) so RTL comes free.
- `clamp()` for fluid type; no JavaScript for layout.
- One stylesheet per concern, imported in order: tokens, base, layout, components, utilities.
- No inline `style` attributes except for measured chart positions.
- Test with JavaScript disabled. The screen should still work.

## Vue and Svelte

- Tokens are global CSS or a theme module, never scoped per component.
- Scoped styles are fine for structure; colour, spacing, radius and motion must come from tokens.
- Do not create a wrapper component for every two divs. One card component, one button component, one field component.
- Transitions belong in one place (`<Transition>` / `svelte:transition`) with tokens, not per usage.

## React Native

Different primitives, same rules.

- `StyleSheet.create` at module scope; derive values from a shared theme object generated from `tokens.json`.
- Elevation: Android `elevation`, iOS `shadow*`. Put the difference in one shadow helper, not in every component.
- Type: `fontVariant: ["tabular-nums"]` for values; set `allowFontScaling` intentionally and test at 200%.
- Targets: 44pt minimum, 48dp Android. Do not shrink below 32 in any density.
- Safe areas: `useSafeAreaInsets` for screens; never hard-code a status bar height.
- Dark mode: `useColorScheme` fed by the same derived palette.
- Do not use gradients for buttons. `expo-linear-gradient` is not a design system.

## SwiftUI

- Semantic colours (`Color.primary`, `.secondary`, custom asset colours with light/dark variants) instead of hard-coded RGB.
- Typography with `Font.system(.body, design: .rounded/...)` or a custom family, but respect Dynamic Type: test `.accessibility3`.
- Spacing from a small enum or constants file; SwiftUI's default padding is a starting point, not a decision.
- `contentShape` and 44pt hit areas for icon buttons.
- Motion: `.animation(.snappy(duration: 0.24), value:)`, and honour `@Environment(\.accessibilityReduceMotion)`.
- Sheets over modals for most mobile flows; one sheet at a time.

## Flutter

- `ThemeData` from a seeded or explicit `ColorScheme`; do not pass raw `Color(0x...)` into widgets.
- `TextTheme` mapped to the four roles; `fontFeatures: [FontFeature.tabularFigures()]` for numbers.
- Spacing constants in one file. `EdgeInsets.all(16)` scattered across widgets is the Flutter version of arbitrary values.
- `MediaQuery.textScalerOf(context)` considered; test at 2.0.
- `MaterialApp` theme + darkTheme from the same tokens, not two hand-written themes.
- Avoid `BackdropFilter` and heavy `BoxShadow`; they are expensive and read as decoration.

## Rebuilding from a screenshot or link only

When there is no code to edit, the deliverable is a faithful static rebuild that the owner can hand to a developer.

1. Reproduce the original closely first, in one file. Do not improve anything yet.
2. Screenshot the original; keep it as the before.
3. Run the passes on the rebuild.
4. Put before and after side by side at the same width.
5. State clearly in the report that the code is a reference implementation, not a patch to their app.

For a live URL, save the page and screenshot it if a browser tool is available. Animated backgrounds drawn by script will not survive the save; describe them in the audit instead of faking them.

## Framework gate

- Tokens are defined once and imported, not re-declared per component.
- No framework in the project was swapped.
- No new dependency was added for styling.
- Dark mode uses the same tokens, not a second hand-written palette.
- Type scaling (browser zoom, Dynamic Type, textScaler) does not break layout.
- The platform's own accessibility APIs are used rather than re-implemented.
