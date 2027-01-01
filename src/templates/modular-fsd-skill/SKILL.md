---
name: modular-fsd
description: Architecture of this project - modular architecture combined with Feature-Sliced Design, where every module has its own FSD layers and a public API, and the same layers exist once more above and below the modules. Covers where code belongs, which imports are allowed, how to write index.ts files and what to do when several modules need the same code. Use this skill whenever you add, move, split or import code in src - a new page, feature, module, entity, API request, store or shared component - and when you decide where a file goes, fix a circular or cross import, or review project structure, even when the user never mentions FSD, modules or architecture.
---

# Modular FSD

The module is the center of this architecture. A module is a business area: `auth`, `orders`, `billing`. Everything about that area lives in one folder, and code starts its life there.

Feature-Sliced Design (FSD) organizes the code around that idea on two levels:

- **Inside a module**, FSD layers split the code by responsibility: `pages`, `features`, `entities`, `shared`.
- **On the product level**, the same layers hold what no single module owns. `pages` above the modules combine them, `features`, `entities` and `shared` below the modules serve them.

The rules are the same on both levels: imports go down, neighbours do not know each other, and the outside sees only `index.ts`.

The goal: to work on an area you open one folder, you can change its insides without breaking the rest of the app, and you can delete it by removing the folder and the places above that show it. When a case is not covered below, choose what keeps this true.

The FSD docs start from the page and move code down when a second page needs it. Here the module takes that role: start in the module, and move code to the product level when a second module needs it. Read advice from the FSD docs with that in mind.

For a complete module with code, read [references/module-example.md](references/module-example.md) before you create your first module or slice in a session.

## Map

```
src/
├── app/                        # entry point, providers, route table, global styles
├── pages/                      # screens that combine several modules (optional)
│   └── dashboard/
├── modules/                    # business areas
│   └── orders/                 # module
│       ├── pages/              # layer: screens of this module, or its part of a shared screen
│       │   └── order-list/     # slice
│       │       ├── ui/         # segment
│       │       └── index.ts    # public API of the slice
│       ├── features/           # layer: user actions and ready blocks
│       │   ├── cancel-order/
│       │   └── recent-orders/
│       ├── entities/           # layer: business objects of this module (optional)
│       │   └── order/
│       ├── shared/             # layer: helpers of this module (optional)
│       └── index.ts            # public API of the module
├── features/                   # actions and blocks that several modules need (optional)
│   └── add-to-favorites/
├── entities/                   # business objects that several modules need (optional)
│   └── user/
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

Names: folders in `kebab-case`. A module is a business area (`orders`), a page is a screen (`order-list`), a feature is an action (`cancel-order`) or a block that works on its own (`recent-orders`), an entity is a singular noun (`order`). There is no `widgets` layer: such blocks are features.

## Imports

```
app → pages → modules → features → entities → shared
                 └─ pages → features → entities → shared
```

| Code in           | May import                                                                          |
| ----------------- | ----------------------------------------------------------------------------------- |
| `app`             | Everything below it                                                                 |
| `pages`           | `~modules`, `~features`, `~entities`, `~shared`                                     |
| module `pages`    | `features`, `entities`, `shared` of the module, `~features`, `~entities`, `~shared` |
| module `features` | `entities`, `shared` of the module, `~features`, `~entities`, `~shared`             |
| module `entities` | `shared` of the module, `~entities`, `~shared`                                      |
| module `shared`   | `~shared`                                                                           |
| `features`        | `~entities`, `~shared`                                                              |
| `entities`        | `~shared`                                                                           |
| `shared`          | Nothing above it                                                                    |

**Modules do not import each other.** Slices of one layer do not import each other either: a feature does not import another feature. Put them together one layer up.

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
export { RecentOrders } from './features/recent-orders';
export { OrderListPage } from './pages/order-list';
```

- Re-export by name. `export *` hides what the contract is and leaks internals.
- Export only what is used outside now. A module exports its pages and the ready blocks that `app` and `pages` show.
- Keep backend types, queries, raw stores and query keys inside the module. A page above asks for a block (`RecentOrders`), not for the data to build it.
- No code in `index.ts`, only re-exports.
- Segments have no `index.ts` of their own, except in `shared`, where segments are the public API.
- Before you change or remove an export, find its users: search for `~modules/orders`.
- A heavy component in `~shared/ui` (editor, charts) gets its own folder with an `index.ts` and is imported from there, so that it does not reach every page.

## When code is needed outside its module

Ask who needs it:

1. **A screen that combines several modules**, such as a dashboard. The screen goes to the product level `pages` and imports the modules. The modules stay as they are, each exports its block.
2. **A second module.** The code no longer belongs to one area, so it moves down to the product level: a business object to `entities`, an action or a block to `features`, code without business meaning to `shared`.
3. **Two modules keep needing each other.** They are one business area: merge them.

A screen stays inside a module while it is about that module only. When it has to show a block of another module, add a page on the product level that puts the blocks next to each other. An order page with its invoice is a page over `orders` and `billing`, not a reason for `orders` to know about `billing`:

```
pages/order-details → ~modules/orders (OrderDetails)
                    → ~modules/billing (InvoiceCard)
```

Each module gives the page one ready block, and the page passes what both need, usually an id. Such a block is a feature (`InvoiceCard`). If it uses features itself, like `OrderDetails` with its cancel button, it is a slice in the `pages` layer of the module: the module's part of the screen. If a block has to appear inside a block of another module, the page passes it in through `children` or a prop.

**A value is not a block.** When your own block needs one value of another module's object, such as the status of the order in a row of invoices, and the backend can send it with your object, it is a field of your type. Otherwise the object is needed by two modules and moves down to `entities`.

**When an action changes the data of another module**, for example cancelling an order voids its invoice:

- Both are on one page: the page connects them. It listens to the block of `orders` and calls a hook that `billing` exports for this (`useRefreshInvoices`, in the `api` of the invoice entity).
- They are on different screens: nobody connects them. `billing` knows that its invoices change from outside, so it sets `staleTime: 0` on that query, and the data is loaded again when its screen opens.

A feature that moves down takes the entities it uses with it, because the product level cannot import from a module.

`pages` and `app` do not count as a second module when they show a ready block: a button that belongs to orders stays in `orders` when the home page shows it too. The exception is data that `app` needs on every screen, such as the current user for route guards. It goes to the top-level `entities`.

Top-level entities do not import each other. If an order has to show its customer, give `Order` its own small field with what it needs (`customer: { id, name }`) instead of importing the `Customer` type. Merge entities that always change together.

## Where code goes

Start as close to the usage as possible, in the module, and move code when a second user appears. Moving it later is cheap. Code that was shared too early is not, because everyone already depends on it. Two pieces that only look alike but change for different reasons are not a second user: keep both.

Inside a module:

1. Markup and state of one page → that page's slice, even if it is long.
2. A user action with its own request, form or rules (`sign-in`, `cancel-order`) → `features`, even if one page uses it so far: it describes what the module can do. A small interaction, such as opening a panel, stays in the page.
3. A block that loads its own data and is shown outside the module (`recent-orders`) → `features`, or `pages` if it uses features itself.
4. A business object needed by several slices of the module → `entities`.
5. No business meaning, used only here → `shared` of the module.

On the product level the bar is higher, because every module sees what is there:

1. A screen that combines several modules → `pages`. It arranges blocks and passes ids. Rules and requests stay in the modules, except a request for data that belongs to none of them, such as dashboard totals.
2. An action or block needed by two modules (`add-to-favorites`) → `features`.
3. A business object needed by two modules, or by `app` on every screen (`user`) → `entities`.
4. No business meaning, needed by two modules → `shared`.
5. Concerns the whole app → `app`: providers, route table and guards in `app/providers`, layouts in `app/layouts`.

Common cases:

| Code                                            | Place                                                                                                                             |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| HTTP client, interceptors                       | `~shared/api`                                                                                                                     |
| Access token that the HTTP client reads         | `~shared/api`: the client cannot import from a layer above                                                                        |
| Query for a business object                     | `api` of its entity, even if one page uses it: the entity owns the mapping                                                        |
| Query for data of one screen (dashboard totals) | `api` of that page                                                                                                                |
| Mutation                                        | `api` of the feature that performs it                                                                                             |
| Sign-in form                                    | `features` of the `auth` module                                                                                                   |
| Current user                                    | Top-level `entities/user`                                                                                                         |
| Sign-out, shown in the header and in settings   | Top-level `features/sign-out`                                                                                                     |
| Backend response type and its mapping           | Next to the request, not exported. The rest of the app sees the mapped type                                                       |
| Business rule (`canCancelOrder`)                | `model` of the entity, as a pure function                                                                                         |
| Client store                                    | `model` of the slice that owns the state                                                                                          |
| URL of a page                                   | `~shared/config`: a constant, or a function if it has parameters: `orderPath(id)`, and `orderPath(':orderId')` in the route table |
| Button, input, modal                            | `~shared/ui`                                                                                                                      |
| Test                                            | Next to the file it tests                                                                                                         |

If a mutation returns a business object, its request function lives in the `api` of the entity, which owns the mapping. The feature wraps that function in the mutation.

## New module

1. Check that it is a business area with its own terms. One more screen of an existing area is a page in that module. A screen that only combines other modules is a page in `src/pages`. Neither is a new module.
2. Look at which objects and actions it shares with other modules and place those first.
3. Create only the slices that the task needs, from the bottom up: entities, features, pages.
4. Write the `index.ts` of each slice, then the `index.ts` of the module.
5. Add its pages to the route table in `src/app/providers/routes` with a lazy import of `~modules/<module>`, so that the module becomes its own chunk. Import product pages the same way: `~pages/<page>`.

Watch what gets loaded. One static import of a module from `app`, for example a button in the header, pulls the whole module into the entry chunk. A product page loads the whole chunk of every module it shows. If that is too much, load the block with `React.lazy`, so that the rest of the screen does not wait for it.

## Before finishing

Run `npm run lint`. `eslint.boundaries.js` checks every import in `src`, type imports too: the direction of layers, modules and slices that import their neighbours, public APIs, the form of the path, `export *` and files outside the known layers.

When an import fails, move the code, do not silence the rule with `eslint-disable`. The sections above say where it belongs.

ESLint does not see these, so check them in the diff yourself:

- **Exports that nobody outside uses.**
- **Code shared too early:** something new in the top-level `features`, `entities` or `shared` that only one module uses and `app` does not.
- **A product page that grew logic:** the requests and business rules of a module stay in that module.
