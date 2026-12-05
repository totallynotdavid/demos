import { describe, expect, test } from "bun:test";

import { challenges, findChallenge, tracks } from "../src/challenges/index.ts";
import { passed } from "../src/grade.ts";
import { solutions } from "./solutions.ts";
import { runInWorker } from "./worker.ts";

test("challenge ids are unique and each has a reference solution", () => {
  const ids = challenges.map((challenge) => challenge.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(solutions).sort()).toEqual([...ids].sort());
  expect(tracks.map((track) => track.challenges.length)).toEqual([4, 4, 4]);
});

describe.each(
  challenges.map((challenge) => [challenge.id, challenge] as const),
)("%s", (id, challenge) => {
  test("the reference solution passes every case", async () => {
    const results = await runInWorker(solutions[id], challenge);
    expect(results).toEqual(
      challenge.cases.map(() => expect.objectContaining({ status: "pass" })),
    );
  });

  test("the starter code does not pass", async () => {
    expect(passed(await runInWorker(challenge.starter, challenge))).toBe(false);
  });
});

describe("hostile or broken code", () => {
  const challenge = findChallenge("balanced-brackets");
  if (!challenge) throw new Error("missing challenge");
  const outcomes = async (code: string, limit?: number) =>
    (await runInWorker(code, challenge, limit)).map((result) =>
      result.status === "error" ? result.error : result.status,
    );

  test("a syntax error stops the run", async () => {
    const [first, second] = await outcomes("function isBalanced(");
    expect(first).toContain("SyntaxError");
    expect(second).toBe("not-run");
  });

  test("a missing function is named", async () => {
    expect((await outcomes("const x = 1;"))[0]).toBe(
      "Define a function named isBalanced.",
    );
  });

  test("a thrown error fails its case only", async () => {
    const results = await outcomes(
      "function isBalanced(t) { if (!t) throw new Error('empty'); return true; }",
    );
    expect(results).toEqual([
      "pass",
      "pass",
      "Error: empty",
      "fail",
      "fail",
      "fail",
    ]);
  });

  test("an endless loop times out", async () => {
    const results = await outcomes("function isBalanced() { for (;;); }", 300);
    expect(results[0]).toBe("Timed out.");
    expect(results.slice(1).every((result) => result === "not-run")).toBe(true);
  });

  test("messages posted by the code are ignored", async () => {
    const forged = `
      for (let index = 0; index < 6; index++)
        for (const output of ["true", "false"])
          postMessage({ type: "case", index, output, token: "guess" });
      function isBalanced() { return 0; }`;
    expect(await outcomes(forged)).toEqual(Array(6).fill("fail"));
  });

  test("replacing globals does not reveal the token", async () => {
    const spy = `
      const original = self.postMessage.bind(self);
      let seen;
      self.postMessage = (message) => { seen = message.token; };
      JSON.stringify = () => "true";
      function isBalanced() {
        if (seen) original({ token: seen, type: "fatal", error: "leaked" });
        return 0;
      }`;
    expect(await outcomes(spy)).toEqual(Array(6).fill("fail"));
  });

  test("a result that is not a finite number is an error", async () => {
    expect((await outcomes("function isBalanced() { return NaN; }"))[0]).toBe(
      "Error: Returned NaN.",
    );
  });
});
