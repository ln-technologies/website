import { test } from "node:test";
import assert from "node:assert/strict";
import { appReducer, INITIAL_APP_STATE as S0, cartCount, cartTotalCents, formatPrice, APP_BUSINESSES } from "../components/specialties/apps/app-data.ts";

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
test("bookings allow one of each, bakery allows several", () => {
  assert.equal(APP_BUSINESSES.gym.maxPerItem, 1);
  assert.equal(APP_BUSINESSES.groomer.maxPerItem, 1);
  assert.ok(APP_BUSINESSES.bakery.maxPerItem > 1);
});
