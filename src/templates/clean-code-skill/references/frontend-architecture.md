# Frontend architecture

Defaults for splitting UI code. The project's own architecture rules override them — for where code goes and what it may import, read the `modular-fsd` skill first.

## Layers

```
API → boundary mapper (DTO) → state → container → component
```

Data flows down as props, events flow up as callbacks.

| Layer         | Owns                                                    | Must not contain                                 |
| ------------- | ------------------------------------------------------- | ------------------------------------------------ |
| API functions | Request and typed success/error shapes                  | UI, state updates                                |
| DTO mapper    | Raw → domain mapping, naming translation, validation    | Display formatting                               |
| Store / state | Domain data, business rules, derived values             | DOM, components, CSS classes, display formatting |
| Container     | Reading state, calling actions, choosing what to render | Styles, markup beyond composition                |
| Component     | Markup, styles, UI-only state                           | Store access, fetching, business rules           |

- A hook that touches the store or network is container-level; never call it from a presentational component.
- A growing container splits into sub-containers around one piece of state, not one container with thirty props.

## State

- As local as possible; global only for data shared across screens.
- Store the minimum, derive the rest; one source of truth per fact (URL or store, not both).
- Async and multi-step state as a tagged union or the project's request helper, not several booleans.
- Mutate only through the store's actions.

## Data loading

- Use server-rendered/embedded data before requesting it again.
- Requests only through the project's API layer; map every response at the boundary; type everything downstream against the mapped shape.
- Handle loading, error (checked first), empty and success.
- Do not assume one async action sees another's result unless the code awaits or chains it.

## Component design

- When you design the API: interacting booleans (`isPrimary`, `isSmall`) become one typed `variant`/`size` union. When the task or existing callers fix the prop names, keep them and propose the union in your reply.
- Composition over configuration: `children` and named slots instead of a prop per layout permutation.
- Business rules become a named value from a selector (`canUseFreeShipping`), not an `if` inside the component.
- Wrap native elements transparently: forward the ref, accept `className`, pass through relevant native props.
- Reuse before writing: design-system component → new variant/composition → styled headless primitive → new component.

## Effects and rendering

- Render is pure: no requests, timers, storage or DOM access during render.
- An effect syncs with something external and cleans up; if nothing external is involved, derive during render or act in the event handler.
- Honest dependency arrays; memoise only for a measured need or referential equality.

## SSR and hydration

- First client render must match the server: no `window`, `document`, `localStorage`, viewport size, `Date.now()` or `Math.random()` at module scope or in the first render.
- Browser-only work in effects or handlers; client-only islands get reserved space.

## Cross-cutting

i18n for every user-facing string; analytics and experiment flags fired from containers/actions, with dead flag branches removed when the experiment ends; test ids as screen/module constants passed down through props; nothing secret in client code.
