# JavaScript and TypeScript

Formatting is whatever the project's Prettier/ESLint config says.

## Values and conditions

- `const` by default, `let` when reassigned, never `var`. Declare next to first use.
- `===` / `!==` only. `??` for defaults — `||` throws away `0`, `''` and `false`.
- `?.` only for values that are legitimately optional, never to silence a type error.
- Explicit checks where a number or string decides rendering: `items.length > 0`.
- No nested ternaries — early returns or a lookup object. No `else` after `return`.
- Template literals over concatenation; named constants for every non-obvious number.

## Functions

- Default parameters instead of `||` fallbacks. More than two parameters → one destructured options object.
- No boolean parameters, including `{ includeTax: true }` options that switch behaviour — two functions, or a typed union (`variant: 'compact' | 'full'`).
- Do not mutate parameters; return new values. Handlers: prop `onX`, implementation `handleX`.

## Collections

- `map`/`filter`/`find`/`some` for transformations; `for…of` for side effects, early exit or sequential `await`. `reduce` only when it still reads at a glance.
- `sort()`/`reverse()` mutate — use `toSorted()`/`toReversed()` or copy first.
- `Map`/`Set` for lookups by arbitrary key; objects for fixed shapes.

## Modules

- File order: imports → constants → types → private helpers → exported code. Helpers sit above the component or function that uses them; the export comes last.

```tsx
import styles from './ScoreCard.module.css';
import type { ScoreCardProps } from './ScoreCard.types';

const PRICE_LOCALE = 'ru-RU';

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat(PRICE_LOCALE, { style: 'currency', currency }).format(amount);
}

export function ScoreCard({ title, price, currency }: ScoreCardProps) {
  /* … */
}
```

- Named exports (default only where a framework requires it). Export only what others use.
- No side effects at import time, no circular imports, no writes to `window`/globals or built-in prototypes.
- Use the project's path aliases. Import the function, not the library; lazy-load heavy, rarely used code.

## Async

- `async`/`await`. Every promise is awaited, returned or explicitly handled — a floating promise is a swallowed error.
- Independent work runs in parallel with `Promise.all` / `allSettled`.
- Stop what you start: `AbortController`, clear timers, remove listeners. Ignore stale responses when input changed mid-flight.

## Errors

- Throw `Error` objects; keep the cause: `new Error('cart load failed', { cause: error })`.
- A caught value is `unknown` — narrow before use.
- Follow the project's result convention (`{ data, error }`) and check the error branch first.

## TypeScript

**Never switch the checker off:** no `any` (use `unknown` and narrow), no `as` assertions and no non-null `!` (write a type guard or fix the source type; `as const` and `satisfies` are fine), no `@ts-ignore` and no lint-disable comments.

```ts
function isUser(value: unknown): value is TUser {
  return (
    typeof value === 'object' && value !== null && 'id' in value && typeof value.id === 'string'
  );
}

const parsed: unknown = JSON.parse(raw);

if (!isUser(parsed)) throw new InvalidPayloadError('user', parsed);
```

**Model the domain:**

- Discriminated unions for alternatives; string-literal unions or `as const` objects for closed sets (follow the project if it uses `enum`).
- Exhaustive `switch` with `const unhandled: never = value` in `default`.
- `readonly` for data that must not change; `?` means "may be absent", not "did not think about it".

**Keep types honest:** derive with `typeof`/`keyof`/`Pick`/`Omit`/`ReturnType` instead of repeating shapes; annotate boundaries (exports, props, mappers) and let inference work inside; generics only when they relate input to output; no type-level puzzles. Follow the project's type naming (`TProps`, `Props`) and `type` vs `interface` choice.

## Older advice, updated

From `clean-code-javascript`, take the principle, not the letter: plain typed data over getters/setters; functions and modules before classes; destructuring defaults over `Object.assign`; runtime type checks only at boundaries; polymorphism only for repeated type switches; one concept (not one assert) per test.
