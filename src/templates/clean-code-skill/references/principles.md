# Principles with examples

Bad/Good pairs for the core rules in `SKILL.md`. TypeScript for brevity; the ideas are language-agnostic.

## Scope

AI-written code tends to do more than asked: extra options, layers, files, "improvements" nearby. Each looks reasonable; together they bury the change.

Asked: "the price label should show the currency code".

```ts
// Bad — a formatter factory with options nobody asked for
export const createPriceFormatter = ({ locale = 'en-US', showCode = true, fallback = '—' } = {}) => /* … */

// Good — one line where the label is built
const label = `${formatAmount(price.amount)} ${price.currencyCode}`
```

When refactoring, behaviour is the contract: keep odd behaviour (e.g. `qty || 1` turning 0 into 1, errors swallowed into 0) and list it in your reply as worth a separate fix.

## Abstractions

```ts
// Bad — a shared function already growing flags after two uses
function renderCard(item: TItem, isCompact: boolean, showPrice: boolean, isPromo: boolean) {}

// Good — two small functions; merge when a third case shows what is really common
function renderCatalogCard(item: TItem) {}
function renderPromoCard(item: TPromoItem) {}
```

```ts
// Bad — layers with one implementation
class UserServiceFactory {
  static create() {
    return new UserService(new UserRepository(new DbAdapter()));
  }
}

// Good
async function getUser(id: string) {
  return db.user.findUnique({ where: { id } });
}
```

Single level of abstraction — the top function reads like the task description:

```ts
async function importOrders(file: File) {
  const rows = parseCsv(await file.text());
  const orders = rows.filter(isPayableOrder).map(toOrder);
  await api.saveOrders(orders);
}
```

## Functions

```ts
// Bad — flag parameter
function createFile(name: string, isTemp: boolean) {
  fs.create(isTemp ? `./temp/${name}` : name);
}

// Good
function createFile(name: string) {
  fs.create(name);
}
function createTempFile(name: string) {
  createFile(`./temp/${name}`);
}
```

```ts
// Bad — reads like a query, mutates its argument and module state
function addItem(items: TItem[], item: TItem) {
  items.push(item);
  cart = items;
  return items.length;
}

// Good
function withItem(items: readonly TItem[], item: TItem): TItem[] {
  return [...items, item];
}
```

## Conditionals

```ts
// Bad — nested
if (user) {
  if (user.isActive) {
    if (user.orders.length > 10) {
      return 0.2;
    } else {
      return 0.1;
    }
  }
}
return 0;

// Good — guard, named constants
if (!user?.isActive) return 0;

return user.orders.length > LOYAL_ORDERS_THRESHOLD ? LOYAL_DISCOUNT : BASE_DISCOUNT;
```

Repeated `switch (plan)` across pricing, limits and labels → one table:

```ts
const PLANS = {
  free: { price: 0, seats: 1, label: 'Free' },
  team: { price: 12, seats: 10, label: 'Team' },
} as const satisfies Record<string, TPlanConfig>;
```

A single branch in one place needs neither a table nor polymorphism.

## Data and state

```ts
// Bad — loading, error and data can all be set at once
type TRequestState<T> = { isLoading: boolean; error?: Error; data?: T };

// Good
type TRequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
```

Exception: if the user specified the interface (`soldOut`, `disabled` props), keep it; model the union internally and suggest the public change in the reply.

Parse, don't validate:

```ts
function toPrice(raw: unknown): TPrice {
  if (!isRawPrice(raw)) throw new InvalidResponseError('price', raw);

  return { amount: raw.amount, currencyCode: raw.currency_code };
}
```

## Side effects

Functional core, imperative shell — decisions are pure, a thin outer layer does I/O:

```ts
function getBannerTitle(promo: TPromo, now: Date): string | null {
  return promo.endsAt > now ? promo.title : null;
}

async function refreshBanner() {
  renderBanner(getBannerTitle(await loadPromo(), new Date()));
}
```

## Errors

```ts
// Bad — the failure disappears
try {
  cart = await loadCart();
} catch (error) {}

// Good — this layer decides what it can do
try {
  cart = await loadCart();
} catch (error) {
  logger.error('cart load failed', { userId, error });
  showCartUnavailable();
}
```

`catch { return [] }` turns "the service is down" into "you have no orders" — a default on failure is a product decision.

## Comments

Good: `// Safari restores this page from bfcache without re-running effects.` · `// Backend caps a batch at 50 ids (KAN-1234).`
Bad: `// increment counter`, commented-out code, `//// HELPERS ////`, `// 2024-03-11 added discount (JD)`.

## Modules

Separate presentation, domain and I/O; one reason to change per module; add variants by adding code (a table entry), not editing branches; small interfaces; inject what is hard to test (clock, HTTP, storage); compose rather than inherit; Law of Demeter (`cart.getTotal()`, not `cart.items.map(…).reduce(…)` everywhere). SOLID is a diagnostic for code that is hard to change, not a template.

## Smells

Rigidity (small change cascades), fragility (breaks elsewhere), needless complexity, needless repetition of a rule, opacity, shotgun surgery, feature envy, primitive obsession, boolean blindness (`doThing(true, false, true)`).

Prompts to look again: a function over ~40 lines or 3 levels of nesting; more than 3 parameters or any boolean one; one behaviour change needing a dozen files.
