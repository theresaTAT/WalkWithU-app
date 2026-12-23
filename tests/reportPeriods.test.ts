import assert from "node:assert/strict";
import test from "node:test";
import { getMonthlyDateRange } from "../src/reportPeriods.ts";

const sampleMonths = [
  "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12",
  "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"
];

for (const length of [1, 3, 6]) {
  test(`${length}-month report includes exactly ${length} monthly records`, () => {
    const range = getMonthlyDateRange(sampleMonths, length);
    const selected = sampleMonths.filter(month => month >= range.start.slice(0, 7) && month <= range.end.slice(0, 7));
    assert.equal(selected.length, length);
    assert.equal(selected.at(-1), "2026-06");
    assert.equal(range.end, "2026-06-30");
  });
}

test("three-month range crosses the year boundary without including a fourth month", () => {
  assert.deepEqual(getMonthlyDateRange(["2025-10", "2025-11", "2025-12", "2026-01"], 3), {
    start: "2025-11-01", end: "2026-01-31"
  });
});

test("February uses the correct last day in leap and ordinary years", () => {
  assert.deepEqual(getMonthlyDateRange(["2024-02"], 1), { start: "2024-02-01", end: "2024-02-29" });
  assert.deepEqual(getMonthlyDateRange(["2025-02"], 1), { start: "2025-02-01", end: "2025-02-28" });
});

test("short history never creates a preset outside the available data", () => {
  assert.deepEqual(getMonthlyDateRange(["2026-05", "2026-06"], 6), {
    start: "2026-05-01", end: "2026-06-30"
  });
});

test("input order does not change the range or mutate the supplied history", () => {
  const months = ["2026-06", "2026-04", "2026-05"];
  const snapshot = [...months];
  assert.deepEqual(getMonthlyDateRange(months, 3), { start: "2026-04-01", end: "2026-06-30" });
  assert.deepEqual(months, snapshot);
});

test("missing/invalid month data and invalid period sizes return an empty range", () => {
  for (const months of [[], ["bad-data", "2026-00", "2026-13"]]) {
    assert.deepEqual(getMonthlyDateRange(months, 3), { start: "", end: "" });
  }
  for (const size of [0, -1, 1.5, Number.NaN]) {
    assert.deepEqual(getMonthlyDateRange(sampleMonths, size), { start: "", end: "" });
  }
});
