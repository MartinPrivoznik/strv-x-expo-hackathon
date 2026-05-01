import { useEffect, useState } from 'react';

import { type Order, type OrdersFilter, subscribeOrders } from '@/lib/firestore';

type OrdersState = {
  orders: Order[];
  loading: boolean;
  error: string | null;
};

export function useOrders(filter: OrdersFilter): OrdersState {
  const [state, setState] = useState<OrdersState>({
    orders: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const unsub = subscribeOrders(
      filter,
      (orders) => setState({ orders, loading: false, error: null }),
      (err) => setState({ orders: [], loading: false, error: err.message }),
    );
    return () => unsub();
  }, [filter]);

  return state;
}
