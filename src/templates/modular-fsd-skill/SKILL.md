---
name: modular-fsd
description: Architecture of this project - modular architecture combined with Feature-Sliced Design, where every module has its own FSD layers and a public API. Covers where code belongs, which imports are allowed, how to write index.ts files and how modules talk to each other. Use this skill whenever you add, move, split or import code in src - a new page, feature, module, entity, API request, store or shared component - and when you decide where a file goes, fix a circular or cross import, or review project structure, even when the user never mentions FSD, modules or architecture.
---

# Modular FSD

Two ideas work together here:

- **Modules** cut the app by business area: `auth`, `orders`, `billing`. Everything about one area lives in one folder.
- **FSD layers** cut each module by responsibility, so dependencies inside it point one way.

The goal: to work on an area you open one folder, you can change its insides without breaking the rest of the app, and you can delete it by removing the folder and its routes. When a case is not covered below, choose what keeps this true.

This is not standard Feature-Sliced Design. There are no top-level `pages`, `features` or `widgets`: pages and features always belong to a module. Advice from the FSD docs applies inside a module, not to `src/` as a whole.

For a complete module with code, read [references/module-example.md](references/module-example.md) before you create your first module or slice in a session.

## Map

```
src/
├── app/                        # entry point, providers, route table, global styles
├── modules/                    # business areas
│   └── orders/                 # module
│       ├── pages/              # layer: screens
│       │   └── order-list/     # slice
│       │       ├── ui/         # segment
│       │       └── index.ts    # public API of the slice
│       ├── features/           # layer: user actions
│       │   └── cancel-order/
│       ├── entities/           # layer: business objects of this module (optional)
│       │   └── order/
│       ├── shared/             # layer: helpers of this module (optional)
│       └── index.ts            # public API of the module
├── entities/                   # business objects used by several modules
└── shared/                     # code without business meaning: UI kit, API client, config
```

Inside a slice, code is grouped into **segments** by purpose:

| Segment  | Contains                                              |
| -------- | ----------------------------------------------------- |
| `ui`     | Components                                            |
| `model`  | Types, business rules, client state                   |
| `api`    | Requests, queries, mutations, mapping of backend data |
| `lib`    | Helpers of this slice                                 |
| `config` | Constants and feature flags of this slice             |

Do not create segments named after what the code is (`components`, `hooks`, `types`, `utils`): such a name does not tell the reader what is inside. A type lives next to the code that owns it.

Create a layer, slice or segment when its first file appears. Empty folders and a slice split into four segments with one file each are noise.

Names: folders in `kebab-case`. A module is a business area (`orders`), a page is a screen (`order-list`), a feature is an action (`cancel-order`), an entity is a singular noun (`order`).

## Imports

Dependencies point down, both between the top-level layers and inside a module:

```
app → modules → entities → shared
       └─ pages → features → entities → shared
```

| Code in              | May import                                                             |
| -------------------- | ---------------------------------------------------------------------- |
| `app`                | Public API of modules and entities, `~shared`                          |
| module `pages`       | `features`, `entities`, `shared` of the module, `~entities`, `~shared` |
| module `features`    | `entities`, `shared` of the module, `~entities`, `~shared`             |
| module `entities`    | `shared` of the module, `~entities`, `~shared`                         |
| module `shared`      | `~shared`                                                              |
| top-level `entities` | `~shared`                                                              |
| top-level `shared`   | Nothing above it                                                       |

Slices of one layer do not import each other: a feature does not import another feature. Put them together one layer up, in the page.

The form of the path shows whether you cross a border:

- **Inside a module, and inside `shared`, use relative paths.** In the same slice, import the file itself. From another slice, import its `index.ts`: `'../../../entities/order'`.
- **Across a border, use an alias, one level deep:** `~modules/orders`, `~entities/user`. A longer path such as `~modules/orders/features/cancel-order` skips the public API.
- **From `shared`, import a segment:** `~shared/api`, `~shared/config`.

Never import your own `index.ts`: a slice that imports `'..'` or a module that imports `~modules/<itself>` is a circular import.

## Public API

Every module and every slice has an `index.ts`. It is a contract: the code outside uses only what is listed there, and everything else can change freely.

```ts
// modules/orders/features/cancel-order/index.ts
export { CancelOrderButton } from './ui/CancelOrderButton';

// modules/orders/index.ts
export { OrderDetailsPage } from './pages/order-details';
export { OrderListPage } from './pages/order-list';
```

- Re-export by name. `export *` hides what the contract is and leaks internals.
- Export only what is used outside now. A module usually exports its pages and little else.
- Keep backend types, raw stores and hand-written query keys inside. Export a component, a hook or a function with a clear meaning instead.
- No code in `index.ts`, only re-exports.
- Segments have no `index.ts` of their own, except in `shared`, where segments are the public API.
- Before you change or remove an export, find its users: search for `~modules/orders`.
- A heavy component in `~shared/ui` (editor, charts) gets its own folder with an `index.ts` and is imported from there, so that it does not reach every page.

## When a module needs another module

Modules are independent by default: each dependency between them is one more reason why a change here breaks something there. Take the first option that fits:

1. **Both need the same business object** (type, query, avatar, card): move it to the top-level `entities`.
2. **Both need the same code without business meaning**: move it to the top-level `shared`.
3. **They only meet on the screen**: let the module accept content from outside (`children`, prop) and connect them in `app`.
4. **One really uses the other**, for example a dashboard shows a block from `orders`: import it from `~modules/orders`. This is allowed in one direction only.

Before option 4, check that the other module does not import yours, directly or through a third one. If both need each other, they are one module, or the common part belongs to `entities`.

Top-level entities do not import each other either. If an order has to show its customer, give `Order` its own small field with what it needs (`customer: { id, name }`) instead of importing the `Customer` type. Merge entities that always change together.

## Where code goes

Start as close to the usage as possible and move code down when a second user appears. Moving it later is cheap. Code that was shared too early is not, because everyone already depends on it. Two pieces that only look alike but change for different reasons are not a second user: keep both.

1. Markup and state of one page → that page's slice, even if it is long.
2. A user action with its own request, form or rules (`sign-in`, `cancel-order`) → `features`, even if one page uses it so far. A small interaction, such as opening a panel, stays in the page.
3. A business object needed by several slices of the module → `entities` of the module.
4. A business object needed by several modules, or by a module and `app` → top-level `entities`.
5. No business meaning → `shared` of the module, or top-level `shared` when a second module needs it.
6. Concerns the whole app → `app`: providers, route table and guards in `app/providers`, layouts in `app/layouts`.

Common cases:

| Code                                            | Place                                                                                                     |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| HTTP client, interceptors                       | `~shared/api`                                                                                             |
| Access token that the HTTP client reads         | `~shared/api`: the client cannot import from a layer above                                                |
| Query for a business object                     | `api` of its entity, even if one page uses it: the entity owns the mapping                                |
| Query for data of one screen (dashboard totals) | `api` of that page                                                                                        |
| Mutation                                        | `api` of the feature that performs it.                                                                    |
| Backend response type and its mapping           | Next to the request, not exported. The rest of the app sees the mapped type                               |
| Business rule (`canCancelOrder`)                | `model` of the entity, as a pure function                                                                 |
| Client store                                    | `model` of the slice that owns the state                                                                  |
| URL of a page                                   | `~shared/config`: a constant, or a function if it has parameters (`customerPath(id)`). Route table: `app` |
| Button, input, modal                            | `~shared/ui`                                                                                              |
| Test                                            | Next to the file it tests                                                                                 |

If a mutation returns a business object, its request function lives in the `api` of the entity, which owns the mapping. The feature wraps that function in the mutation.

## New module

1. Check that it is a business area with its own terms. One more screen of an existing area is a page in that module, not a new module.
2. Look at which objects it shares with other modules and place those first.
3. Create only the slices that the task needs, from the bottom up: entities, features, pages.
4. Write the `index.ts` of each slice, then the `index.ts` of the module.
5. Add its pages to the route table in `src/app/providers/routes` with a lazy import of `~modules/<module>`, so that the module becomes its own chunk. One static import of the module from `app`, for example a sign-out button in the header, pulls the whole module back into the entry chunk: load such a block with `React.lazy`.

## Before finishing

Run these from the project root. Each should print nothing:

```bash
# Imports that skip a public API
grep -rnE "'~(modules|entities)/[^/']+/" src

# Lower layers that import upper ones
grep -rnE "'~(app|modules)" src/entities src/shared
grep -rnE "'~app" src/modules
grep -rnE "'(\.\./)+pages/" src/modules | grep -E "^src/modules/[^/]+/(features|entities|shared)/"
grep -rnE "'(\.\./)+features/" src/modules | grep -E "^src/modules/[^/]+/(entities|shared)/"

# Slices that import a slice of the same layer
grep -rnE "'\.\./\.\./[a-z-]+'" src/modules | grep -E "^src/modules/[^/]+/(pages|features|entities)/"
grep -rnE "'(~entities/|\.\./\.\./[a-z-]+')" src/entities

# Wildcard re-exports
grep -rn "export \*" src --include=index.ts
```

They do not see cycles between modules. If you added an import of another module, check that it does not lead back to yours.

Then look at the diff once more: is anything exported that nobody outside uses, and is there a new slice in the top-level `entities`, or new code in the top-level `shared`, that only one module uses and `app` does not?
