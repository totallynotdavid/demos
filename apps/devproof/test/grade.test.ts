import { expect, test } from "bun:test";

import { createRun, equal, passed } from "../src/grade.ts";

test("equality ignores key order and nothing else", () => {
  expect(equal({ a: 1, b: [2] }, { b: [2], a: 1 })).toBe(true);
  expect(equal([1, 2], [2, 1])).toBe(false);
  expect(equal([], {})).toBe(false);
  expect(equal({ a: 1 }, { a: 1, b: 2 })).toBe(false);
  expect(equal(1, "1")).toBe(false);
  expect(equal(null, {})).toBe(false);
});

test("only the first message of a case counts", () => {
  const run = createRun([{ args: [], expected: 1 }], "t");
  const message = { token: "t", type: "case", index: 0 };
  run.receive({ ...message, output: "2" });
  run.receive({ ...message, output: "1" });
  expect(run.results()).toEqual([{ status: "fail", actual: "2" }]);
});

test("foreign and malformed messages are dropped", () => {
  const run = createRun([{ args: [], expected: 1 }], "t");
  for (const message of [
    null,
    "case",
    { token: "other", type: "case", index: 0, output: "1" },
    { token: "t", type: "case", index: 5, output: "1" },
    { token: "t", type: "case", index: 0, output: 1 },
  ])
    expect(run.receive(message)).toBe(false);
  expect(run.results("Stopped.")).toEqual([
    { status: "error", error: "Stopped." },
  ]);
});

test("no cases is not a pass", () => {
  expect(passed([])).toBe(false);
});
