import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCallScript, BUSINESSES, jobLabel, VOICES } from "../components/specialties/agentic/script.ts";

const ALL = ["book", "answer", "message", "text"];
const actions = (s) => s.lines.filter((l) => l.action).map((l) => l.action);

test("greeting uses business place and agent name", () => {
  const s = buildCallScript("dental", ALL, "Nova");
  assert.equal(s.lines[0].who, "agent");
  assert.match(s.lines[0].text, new RegExp(`${BUSINESSES.dental.place}.*Nova`));
});
test("empty or blank agent name falls back to Ava", () => {
  assert.match(buildCallScript("salon", ALL, "   ").lines[0].text, /Ava/);
});
test("booking + texting on: one booking, one text, booking action names the slot", () => {
  const s = buildCallScript("auto", ALL, "Ava");
  assert.deepEqual(s.summary, { bookings: 1, messages: 0, texts: 1 });
  assert.ok(actions(s).includes(`Booked ${BUSINESSES.auto.slot}`));
  assert.ok(actions(s).includes("Texted confirmation"));
});
test("booking off, messages on: takes a message, never books", () => {
  const s = buildCallScript("dental", ["answer", "message"], "Ava");
  assert.deepEqual(s.summary, { bookings: 0, messages: 1, texts: 0 });
  assert.ok(!actions(s).some((a) => a.startsWith("Booked")));
});
test("answer off: no question-and-answer exchange", () => {
  const s = buildCallScript("restaurant", ["book"], "Ava");
  assert.ok(!s.lines.some((l) => l.text === BUSINESSES.restaurant.question));
});
test("no jobs: still a valid greeting and goodbye, zero summary", () => {
  const s = buildCallScript("salon", [], "Ava");
  assert.ok(s.lines.length >= 2);
  assert.equal(s.lines.at(-1).who, "agent");
  assert.deepEqual(s.summary, { bookings: 0, messages: 0, texts: 0 });
});
test("restaurant books reservations, others appointments", () => {
  assert.equal(jobLabel("book", "restaurant"), "Take reservations");
  assert.equal(jobLabel("book", "dental"), "Book appointments");
});
test("voices", () => assert.deepEqual(Object.keys(VOICES), ["warm", "clear", "upbeat"]));
