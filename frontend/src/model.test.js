import test from "node:test";
import assert from "node:assert/strict";
import { week, month, shift } from "./model.js";
test("Semana de segunda a domingo atravessa a virada", () => {
  assert.deepEqual(week("2027-01-01"), [
    "2026-12-28",
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
  ]);
});
test("Ano bissexto", () => assert.equal(shift("2028-02-28", 1), "2028-02-29"));
test("Janeiro volta a dezembro", () =>
  assert.equal(month("2027-01-31", -1), "2026-12-01"));
