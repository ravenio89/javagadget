import { useSyncExternalStore } from "react";

export const MAX_FAST_ORDERS = 10;
export const TERMINAL_ORDER_STATUSES = new Set(["completed", "cancelled", "refunded"]);

export type FastOrderItem = {
  name: string;
  quantity: number;
  total: number;
};

export type FastOrder = {
  number: string;
  email: string;
  status: string;
  total: number;
  date: string;
  paymentUrl: string | null;
  shippingTitle?: string | undefined;
  customerName?: string | undefined;
  items: FastOrderItem[];
};

const KEY = "javagadget-fast-orders-v1";
const EMPTY: FastOrder[] = [];
let orders: FastOrder[] = [];
let loaded = false;
const listeners = new Set<() => void>();

export function isTerminalFastOrderStatus(status: string): boolean {
  return TERMINAL_ORDER_STATUSES.has(status.trim().toLowerCase());
}

/** Pure helper: upsert fast order, drop terminal statuses, cap at MAX_FAST_ORDERS (10). */
export function upsertFastOrderList(list: FastOrder[], incoming: FastOrder): FastOrder[] {
  if (isTerminalFastOrderStatus(incoming.status)) {
    return list.filter((o) => o.number !== incoming.number);
  }
  const rest = list.filter((o) => o.number !== incoming.number);
  return [incoming, ...rest].slice(0, MAX_FAST_ORDERS);
}

/** Pure helper: merge synced WooCommerce statuses and auto-remove completed/cancelled orders. */
export function reconcileFastOrderList(
  list: FastOrder[],
  updates: {
    number: string;
    status: string;
    total?: number;
    date?: string;
    paymentUrl?: string | null;
    shippingTitle?: string | undefined;
    items?: FastOrderItem[];
  }[],
): { next: FastOrder[]; removedNumbers: string[] } {
  const byNumber = new Map(updates.map((u) => [u.number, u]));
  const next: FastOrder[] = [];
  const removedNumbers: string[] = [];

  for (const existing of list) {
    const u = byNumber.get(existing.number);
    if (!u) {
      next.push(existing);
      continue;
    }
    if (isTerminalFastOrderStatus(u.status)) {
      removedNumbers.push(existing.number);
      continue;
    }
    next.push({
      ...existing,
      status: u.status,
      total: u.total ?? existing.total,
      date: u.date ?? existing.date,
      paymentUrl: u.paymentUrl !== undefined ? u.paymentUrl : existing.paymentUrl,
      shippingTitle: u.shippingTitle ?? existing.shippingTitle,
      items: u.items && u.items.length > 0 ? u.items : existing.items,
    });
  }

  return { next: next.slice(0, MAX_FAST_ORDERS), removedNumbers };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    orders = Array.isArray(raw)
      ? (raw as FastOrder[]).filter((o) => !isTerminalFastOrderStatus(String(o.status ?? ""))).slice(0, MAX_FAST_ORDERS)
      : [];
  } catch {
    orders = [];
  }
}

function commit(next: FastOrder[]) {
  orders = next.slice(0, MAX_FAST_ORDERS);
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(orders));
  }
  listeners.forEach((l) => l());
}

export const fastOrders = {
  add: (order: FastOrder) => {
    load();
    commit(upsertFastOrderList(orders, order));
  },
  remove: (orderNumber: string) => {
    load();
    commit(orders.filter((o) => o.number !== orderNumber));
  },
  reconcile: (
    updates: Parameters<typeof reconcileFastOrderList>[1],
  ): string[] => {
    load();
    const { next, removedNumbers } = reconcileFastOrderList(orders, updates);
    commit(next);
    return removedNumbers;
  },
  clear: () => commit([]),
};

export function useFastOrders(): FastOrder[] {
  return useSyncExternalStore(
    (cb) => {
      load();
      listeners.add(cb);
      cb();
      return () => listeners.delete(cb);
    },
    () => (loaded ? orders : EMPTY),
    () => EMPTY,
  );
}
