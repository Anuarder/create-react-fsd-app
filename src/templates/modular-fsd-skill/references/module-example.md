# Example: the orders module

A list of orders where a new order can be cancelled. Every file is shown except `~shared/api`, which exports an axios instance named `apiClient`.

```
modules/orders/
├── pages/
│   └── order-list/
│       ├── ui/OrderListPage.tsx
│       └── index.ts
├── features/
│   └── cancel-order/
│       ├── api/use-cancel-order.ts
│       ├── ui/CancelOrderButton.tsx
│       └── index.ts
├── entities/
│   └── order/
│       ├── api/order-queries.ts
│       ├── model/order.ts
│       └── index.ts
└── index.ts
```

## Entity: what an order is

Both the page and the feature need an order, so it is an entity of the module. `OrderDto` is not exported: if the backend renames a field, only this file changes. A query with a parameter is a function next to it: `orderQuery(orderId)`.

`modules/orders/entities/order/model/order.ts`

```ts
export interface Order {
  id: string;
  status: 'new' | 'shipped' | 'cancelled';
  total: number;
}

export function canCancelOrder(order: Order): boolean {
  return order.status === 'new';
}
```

`modules/orders/entities/order/api/order-queries.ts`

```ts
import { queryOptions } from '@tanstack/react-query';

import { apiClient } from '~shared/api';

import type { Order } from '../model/order';

interface OrderDto {
  id: number;
  state: Order['status'];
  total_cents: number;
}

function toOrder(dto: OrderDto): Order {
  return { id: String(dto.id), status: dto.state, total: dto.total_cents / 100 };
}

function fetchOrders(): Promise<Order[]> {
  return apiClient.get<OrderDto[]>('/orders').then(({ data }) => data.map(toOrder));
}

export const orderListQuery = queryOptions({ queryKey: ['orders'], queryFn: fetchOrders });
```

`modules/orders/entities/order/index.ts`

```ts
export { orderListQuery } from './api/order-queries';
export { canCancelOrder, type Order } from './model/order';
```

## Feature: what the user does

The mutation lives next to the button that runs it. It refreshes the list through `orderListQuery.queryKey` and does not repeat the key.

`modules/orders/features/cancel-order/api/use-cancel-order.ts`

```ts
import { type UseMutationResult, useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '~shared/api';

import { orderListQuery } from '../../../entities/order';

async function cancelOrder(orderId: string): Promise<void> {
  await apiClient.post(`/orders/${orderId}/cancel`);
}

export function useCancelOrder(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderListQuery.queryKey }),
  });
}
```

`modules/orders/features/cancel-order/ui/CancelOrderButton.tsx`

```tsx
import type { ReactElement } from 'react';

import { type Order, canCancelOrder } from '../../../entities/order';
import { useCancelOrder } from '../api/use-cancel-order';

interface CancelOrderButtonProps {
  order: Order;
}

function CancelOrderButton({ order }: CancelOrderButtonProps): ReactElement {
  const { mutate: cancelOrder, isPending } = useCancelOrder();

  return (
    <button
      type="button"
      disabled={!canCancelOrder(order) || isPending}
      onClick={() => cancelOrder(order.id)}
    >
      Cancel order
    </button>
  );
}

export { CancelOrderButton };
```

`modules/orders/features/cancel-order/index.ts`

```ts
export { CancelOrderButton } from './ui/CancelOrderButton';
```

## Page: how it comes together

The page is the only place that knows about both the entity and the feature.

`modules/orders/pages/order-list/ui/OrderListPage.tsx`

```tsx
import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { orderListQuery } from '../../../entities/order';
import { CancelOrderButton } from '../../../features/cancel-order';

function OrderListPage(): ReactElement {
  const { data: orders, isError, isPending } = useQuery(orderListQuery);

  if (isError) {
    return <p role="alert">Could not load orders.</p>;
  }

  if (isPending) {
    return <p>Loading orders…</p>;
  }

  return (
    <ul>
      {orders.map((order) => (
        <li key={order.id}>
          {order.total} <CancelOrderButton order={order} />
        </li>
      ))}
    </ul>
  );
}

export { OrderListPage };
```

`modules/orders/pages/order-list/index.ts`

```ts
export { OrderListPage } from './ui/OrderListPage';
```

## Module: what the app sees

Only the page is public. The button and the entity are details of the module.

`modules/orders/index.ts`

```ts
export { OrderListPage } from './pages/order-list';
```

The route table in `app` loads the module on demand:

```tsx
{
  path: '/orders',
  lazy: async () => {
    const { OrderListPage } = await import('~modules/orders');

    return { Component: OrderListPage };
  },
},
```

## When a second module needs orders

A new `dashboard` module shows how many orders are new. Now two modules need the same business object, so the entity moves down:

1. Move `modules/orders/entities/order/` to `src/entities/order/`. The files inside do not change.
2. In `orders`, replace `'../../../entities/order'` with `'~entities/order'`.
3. In `dashboard`, import `orderListQuery` from `'~entities/order'`.

Do not export `orderListQuery` from `~modules/orders` for this: the dashboard would depend on the whole module to get one query.

If the dashboard needed the ready list with the cancel button, that would be a real use of the module. Then `orders` exports that block from its `index.ts` and `dashboard` imports it from `~modules/orders`, in this direction only.
