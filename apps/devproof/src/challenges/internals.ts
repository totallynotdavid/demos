import type { Track } from "./types.ts";

export const internals: Track = {
  id: "internals",
  title: "Internals",
  goal: "Specialize",
  challenges: [
    {
      id: "run-length",
      title: "Run-length decoder",
      level: "junior",
      summary: "Expand counts, honour escapes, reject broken input.",
      prompt:
        "Decode the text. A decimal count before a character repeats it, and a character without a count appears once. A backslash makes the next character literal, including a digit or a backslash. Return null when the text ends after a count or after a lone backslash.",
      entry: "decode",
      starter: "function decode(text) {\n  return null;\n}\n",
      cases: [
        { args: ["3a2b"], expected: "aaabb" },
        { args: ["ab"], expected: "ab" },
        { args: ["12x"], expected: "xxxxxxxxxxxx" },
        { args: ["2\\3!"], expected: "33!" },
        { args: ["\\\\"], expected: "\\" },
        { args: ["a4"], expected: null },
        { args: ["a\\"], expected: null },
      ],
    },
    {
      id: "lru-cache",
      title: "LRU cache",
      level: "mid",
      summary: "Evict the entry that was used longest ago.",
      prompt:
        'Run the operations against a least recently used cache of the given capacity (at least 1). `["put", key, value]` stores a value. `["get", key]` reads it, or -1 when absent. Both count as a use. Return the results of the gets in order.',
      entry: "runCache",
      starter: "function runCache(capacity, operations) {\n  return [];\n}\n",
      cases: [
        {
          args: [
            2,
            [
              ["put", "a", 1],
              ["put", "b", 2],
              ["get", "a"],
              ["put", "c", 3],
              ["get", "b"],
              ["get", "c"],
            ],
          ],
          expected: [1, -1, 3],
        },
        {
          args: [
            2,
            [
              ["put", "a", 1],
              ["put", "b", 2],
              ["put", "a", 9],
              ["put", "c", 3],
              ["get", "a"],
              ["get", "b"],
            ],
          ],
          expected: [9, -1],
        },
        {
          args: [
            1,
            [
              ["put", "a", 0],
              ["get", "a"],
              ["put", "b", 1],
              ["get", "a"],
            ],
          ],
          expected: [0, -1],
        },
        { args: [3, [["get", "missing"]]], expected: [-1] },
      ],
    },
    {
      id: "build-order",
      title: "Build order",
      level: "mid",
      summary: "Order a dependency graph and detect cycles.",
      prompt:
        "The graph maps each target to the targets it depends on, and every dependency is also a key. Return an order that builds dependencies first. When several targets are ready, take the alphabetically smallest. Return null when there is a cycle.",
      entry: "buildOrder",
      starter: "function buildOrder(graph) {\n  return null;\n}\n",
      cases: [
        {
          args: [{ app: ["lib", "ui"], ui: ["lib"], lib: [] }],
          expected: ["lib", "ui", "app"],
        },
        {
          args: [{ c: [], a: ["c"], b: [] }],
          expected: ["b", "c", "a"],
        },
        { args: [{ b: ["a"], a: [], c: [] }], expected: ["a", "b", "c"] },
        { args: [{}], expected: [] },
        { args: [{ a: ["b"], b: ["a"], c: [] }], expected: null },
        { args: [{ a: ["a"] }], expected: null },
      ],
    },
    {
      id: "inverted-precedence",
      title: "Calculator with inverted precedence",
      level: "senior",
      summary: "Parse expressions where + binds tighter than *.",
      prompt:
        "Evaluate an expression of non-negative integers, `+`, `*`, parentheses and spaces. Here `+` binds tighter than `*`, so `2*3+4` is 14. The input is always well formed.",
      entry: "evaluate",
      starter: "function evaluate(expression) {\n  return 0;\n}\n",
      cases: [
        { args: ["2*3+4"], expected: 14 },
        { args: ["1+2*3+4"], expected: 21 },
        { args: ["(2*3)+4"], expected: 10 },
        { args: ["2 * (3 + 1) * 2"], expected: 16 },
        { args: ["10+(2*(1+1))+3"], expected: 17 },
        { args: ["((42))"], expected: 42 },
      ],
    },
  ],
};
