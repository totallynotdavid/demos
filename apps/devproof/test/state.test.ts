import { expect, test } from "bun:test";

import { parseProgress } from "../src/progress.ts";
import { parseRoute } from "../src/route.ts";

test.each([null, "", "not json", "null", "[]", '{"drafts":5}'])(
  "stored progress %p starts empty",
  (text) => {
    expect(parseProgress(text)).toEqual({ drafts: {}, solved: {}, name: "" });
  },
);

test("stored progress keeps the text fields", () => {
  const stored = { drafts: { a: "x", b: 2 }, solved: { a: "y" }, name: "Ada" };
  expect(parseProgress(JSON.stringify(stored))).toEqual({
    drafts: { a: "x" },
    solved: { a: "y" },
    name: "Ada",
  });
});

test("routes come from the hash", () => {
  expect(parseRoute("")).toEqual({ page: "home" });
  expect(parseRoute("#/")).toEqual({ page: "home" });
  expect(parseRoute("#/c/base58")).toEqual({ page: "challenge", id: "base58" });
  expect(parseRoute("#/proof/a-b_9")).toEqual({
    page: "proof",
    payload: "a-b_9",
  });
  expect(parseRoute("#/c/")).toEqual({ page: "missing" });
  expect(parseRoute("#/nope")).toEqual({ page: "missing" });
});
