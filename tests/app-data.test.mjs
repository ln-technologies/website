import { test } from "node:test";
import assert from "node:assert/strict";
import {
  appReducer,
  INITIAL_APP_STATE as S0,
  cartCount,
  cartTotalCents,
  formatPrice,
  orderSummary,
  latencyMs,
  responseStatus,
  ORDER_STEPS,
  MENU,
  MAX_PER_ITEM,
} from "../components/specialties/apps/app-data.ts";

const add = (s, id, max) => appReducer(s, { type: "add", id, max });

test("add respects max per item", () => {
  assert.equal(add(add(S0, "a", 9), "a", 9).cart.a, 2);
  assert.equal(add(add(S0, "a", 1), "a", 1).cart.a, 1);
});
test("remove decrements and deletes at zero", () => {
  const s = appReducer(add(S0, "a", 9), { type: "remove", id: "a" });
  assert.deepEqual(s.cart, {});
});
test("confirm with empty cart does nothing", () => {
  assert.deepEqual(appReducer(S0, { type: "confirm" }), S0);
});
test("confirm moves to done and clears cart", () => {
  const s = appReducer(add(S0, "a", 9), { type: "confirm" });
  assert.equal(s.tab, "done");
  assert.deepEqual(s.cart, {});
});
test("reset returns the initial state", () => {
  assert.deepEqual(appReducer({ tab: "cart", cart: { a: 2 } }, { type: "reset" }), S0);
});
test("count, total and price format", () => {
  const items = [{ id: "a", name: "", detail: "", priceCents: 350 }, { id: "b", name: "", detail: "", priceCents: 1200 }];
  assert.equal(cartCount({ a: 2, b: 1 }), 3);
  assert.equal(cartTotalCents({ a: 2, b: 1 }, items), 1900);
  assert.equal(formatPrice(1900), "$19.00");
});
test("the bakery menu allows several of each item, all priced", () => {
  assert.ok(MAX_PER_ITEM > 1);
  assert.ok(MENU.every((i) => i.priceCents > 0));
});
test("order summary lists quantities in menu order", () => {
  assert.equal(orderSummary({ latte: 1, croissant: 2 }, MENU), "2× Butter croissant, 1× Oat latte");
  assert.equal(orderSummary({}, MENU), "");
});
test("slow network is always slower than fast", () => {
  assert.ok(latencyMs("fast", 1) < latencyMs("slow", 0));
  assert.equal(latencyMs("fast", -5), latencyMs("fast", 0));
  assert.equal(latencyMs("slow", 9), latencyMs("slow", 1));
});
test("server answers 201 for new orders, 200 otherwise, 503 in an outage", () => {
  assert.equal(responseStatus("POST", "up"), 201);
  assert.equal(responseStatus("GET", "up"), 200);
  assert.equal(responseStatus("PUT", "up"), 200);
  for (const m of ["GET", "PUT", "POST", "PATCH"]) assert.equal(responseStatus(m, "down"), 503);
});
test("orders go paid, preparing, ready", () => {
  assert.deepEqual(ORDER_STEPS.map((s) => s.status), ["paid", "preparing", "ready"]);
});
