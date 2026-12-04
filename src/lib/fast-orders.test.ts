import { describe, expect, it } from "vitest";
import {
  MAX_FAST_ORDERS,
  reconcileFastOrderList,
  upsertFastOrderList,
  type FastOrder,
} from "./fast-orders";

function makeOrder(num: number, status = "pending"): FastOrder {
  return {
    number: String(num),
    email: "guest@example.com",
    status,
    total: 250000,
    date: "2026-12-04T10:00:00.000Z",
    paymentUrl: `https://store.javagadget.com/checkout/order-pay/${num}/`,
    items: [{ name: `Produk #${num}`, quantity: 1, total: 250000 }],
  };
}

describe("fast-orders store logic", () => {
  it("caps stored Fast Orders at 10 newest active orders", () => {
    let list: FastOrder[] = [];
    for (let i = 1; i <= 13; i++) {
      list = upsertFastOrderList(list, makeOrder(1000 + i));
    }
    expect(list.length).toBe(MAX_FAST_ORDERS);
    expect(list[0]?.number).toBe("1013");
    expect(list[9]?.number).toBe("1004");
  });

  it("automatically removes orders whose synced status becomes completed, cancelled, or refunded", () => {
    const list = [makeOrder(201, "pending"), makeOrder(202, "pending"), makeOrder(203, "processing")];
    const { next, removedNumbers } = reconcileFastOrderList(list, [
      { number: "201", status: "cancelled" },
      { number: "202", status: "processing", total: 260000 },
      { number: "203", status: "completed" },
    ]);

    expect(removedNumbers).toEqual(["201", "203"]);
    expect(next.length).toBe(1);
    expect(next[0]?.number).toBe("202");
    expect(next[0]?.status).toBe("processing");
    expect(next[0]?.total).toBe(260000);
  });

  it("does not store an order if incoming status is already cancelled or completed", () => {
    const list = upsertFastOrderList([makeOrder(301)], makeOrder(301, "completed"));
    expect(list).toEqual([]);
  });
});
