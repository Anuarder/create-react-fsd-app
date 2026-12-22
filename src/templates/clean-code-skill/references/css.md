# CSS

Goal: a stylesheet that reads as a flat list of "this class looks like this" — no logic to decode, no specificity to fight, nothing that breaks when markup moves.

This project styles with Tailwind utilities (see `CLAUDE.md`). The same split applies: JS picks a named variant, and the variant maps to a list of utilities. The selector, boundary and hygiene rules below are for the rare custom CSS.

## 1. JS decides, CSS describes

Selected, disabled, empty, promoted, variant B — those are decisions. They belong in code, with names and types. CSS gets the result as one class and only says what it looks like.

```css
/* Bad — the logic lives in a selector */
.card.selected:not(.disabled) > .header .title:not(:only-child) {
  color: var(--color-accent);
}
```

```tsx
// Good — computed once, named, one class
const isHighlighted = isSelected && !isDisabled && hasIcon

<h3 className={cn(styles.title, isHighlighted && styles.titleHighlighted)}>{title}</h3>
```

Test: can you tell what a rule does without knowing the surrounding markup? If not, the condition is in the wrong place.

## 2. Where a condition lives

| Condition                                                               | Lives in                                              |
| ----------------------------------------------------------------------- | ----------------------------------------------------- |
| Props, app state, business rules, flags, experiments                    | JS → one class (`isSoldOut && styles.soldOut`)        |
| Several conditions combined                                             | JS → named boolean → one class                        |
| Variant from a closed set                                               | JS → one class per value (``styles[`size-${size}`]``) |
| Hover, focus, active; native `:disabled`, `:checked`                    | CSS pseudo-class on the same element                  |
| Viewport, container, user preferences                                   | `@media`, `@container`, `prefers-reduced-motion`      |
| State already in the DOM (`aria-*`, `data-*` from a headless primitive) | attribute selector on that element                    |
| Runtime value (progress, offset)                                        | custom property set from JS: `--progress: 0.4`        |
| Spacing between siblings                                                | the parent's `gap`                                    |

Do not move interaction or responsiveness into JS: a `mouseenter` handler or a breakpoint hook that only picks a class replaces a free, SSR-safe browser feature with re-renders and hydration mismatches. Do not mirror DOM state into a second class.

## 3. Flat selectors

- One class per rule, optionally with one pseudo-class or attribute.
- No IDs, no tag-qualified classes (`a.link`), no bare tags inside components.
- No descendant/child chains (`.card .title`), no compound state classes (`.card.selected`), no `:not()` chains, no `:has()` reaching for something the component already knows.
- Nesting only for the same element's pseudo-classes, pseudo-elements and at-rules — never to mirror the DOM.
- No `!important`, except to override third-party/legacy CSS, with a comment naming it.

Allowed with a one-line comment: styling HTML you do not render (CMS, third-party), a hover on the card affecting its own child within the same file, purely structural selectors without state (`:nth-child(even)` striping).

## 4. Variants and states

- One modifier class per variant value and per state, containing only what differs from the base.
- Modifiers do not combine in CSS. If "large + selected" needs a special look, JS computes it and applies a dedicated class.
- Compose classes with the project's helper (`classnames` / `clsx`), never by concatenation.
- Name classes by role (`.title`, `.priceOld`), not appearance (`.bigRedText`, `.mt16`).
- A variant can just set custom properties on the root (`.size-s { --card-padding: 8px }`) that the other rules read.

## 5. Component boundaries

- Style only your own elements; never reach into a child component's internals — give the child a prop or `className`.
- No outer margin, no self-positioning: the parent layout places components.
- Scoped styles (CSS Modules or equivalent); no new global classes.
- Design-system components and tokens first; custom CSS only for what they do not cover.

## 6. Values

- No hardcoded colours, spacing, font sizes, radii, shadows, z-indexes or durations — use tokens. No token? Define a local custom property at the top of the root class with a comment, so it is one line to promote.
- No magic numbers (`top: 37px`); derive with `calc()` from tokens or name it.
- Relative units for type; unitless `line-height`; `z-index` from a shared scale or `isolation: isolate`.

## 7. Layout, responsive, motion

- Flex/grid with `gap`; let content size things; `min-*`/`max-*` and `aspect-ratio` over fixed sizes.
- Reserve space for late content (images, async blocks) to prevent layout shift.
- `position: absolute` for overlays and decorations only.
- Mobile first: base styles for small screens, `min-width` queries add to them. Breakpoints from shared variables/mixins; queries next to the rule they modify.
- Animate `transform`/`opacity`, list transition properties (never `all`), respect `prefers-reduced-motion`.

## 8. Hygiene

- Declarations grouped: layout → box model → typography → visual → interaction.
- Longhands when setting one aspect (`background-color`, not `background`).
- No hand-written vendor prefixes. Delete a class with its last usage. Comments only for why (a browser bug, a legacy override).
