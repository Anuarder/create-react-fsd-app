# HTML and JSX markup

The right element brings focus, keyboard support, semantics and SEO for free; the wrong one has to be rebuilt in JS and ARIA, and usually is not.

## Semantics

- Action → `<button type="button">`. Navigation → `<a href>`. Never `<div onClick>` or `<a href="#">`.
- Regions: `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`; self-contained content: `<article>`/`<section>` with a heading; lists: `<ul>`/`<ol>`; data: `<table>` with `<th scope>`.
- One `<h1>` per page; heading levels follow the outline, sized with CSS.
- Never nest interactive elements (a button inside a link). A whole-card link is a stretched `::after` on the real link, with other controls as siblings above it.
- `<div>`/`<span>` only when nothing semantic fits; avoid wrappers that exist for one CSS property.

## Forms

- Every control has a label (`<label>` or `aria-label`); correct `type`, `autocomplete`, `inputmode`, `name`.
- Submit through the form's `submit` event; buttons state their `type`.
- Errors are text linked with `aria-describedby`, plus `aria-invalid`; native validation attributes where they fit.

## Images

- `alt` always: describe meaningful images, `alt=""` for decorative ones.
- Reserve space: `width`/`height` attributes or `aspect-ratio`. `loading="lazy"` below the fold; the main above-the-fold image eager with `fetchpriority="high"`; `srcset`/`sizes` for responsive images.
- Decorative icons `aria-hidden="true"`; icon-only controls need an accessible name.

## Accessibility

- Native semantics first; ARIA only for patterns HTML cannot express, and then the full pattern.
- Everything clickable is focusable and keyboard-operable, with visible `:focus-visible`. DOM order is tab order — no positive `tabindex`.
- Announce important dynamic changes (live region or focus move). Screen-reader-only text via a visually-hidden utility, not `display: none`.
- Link and button text makes sense out of context.

## Security and hygiene

- `target="_blank"` with `rel="noopener noreferrer"`. No unsanitised HTML (`innerHTML`, `dangerouslySetInnerHTML`). Validate URLs from external input (no `javascript:`).
- No inline `style` or event attributes in HTML, no presentational markup (`<br>` or `&nbsp;` for spacing).
- Unique, generated `id`s in reusable components; user-facing text through i18n; test hooks (`data-testid`) never double as style or JS selectors.

## JSX

- `key` from data identity, not the index (except static lists).
- `{items.length > 0 && …}`, never `{items.length && …}` (renders `0`).
- Compute named booleans above `return`; fragments instead of wrapper divs; do not spread unknown props onto DOM elements.
