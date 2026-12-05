import type { Track } from "./types.ts";

export const interview: Track = {
  id: "interview",
  title: "Interview foundations",
  goal: "Get a job",
  challenges: [
    {
      id: "unique-by",
      title: "Remove duplicates by key",
      level: "junior",
      summary: "Keep the first item for every value of a key.",
      prompt:
        "Return the items with duplicates removed. Two items are duplicates when they hold the same value under `key`. Keep the first one and keep the original order.",
      entry: "uniqueBy",
      starter: "function uniqueBy(items, key) {\n  return items;\n}\n",
      cases: [
        {
          args: [[{ id: 1 }, { id: 2 }, { id: 1 }], "id"],
          expected: [{ id: 1 }, { id: 2 }],
        },
        {
          args: [
            [
              { tag: "a", n: 1 },
              { tag: "a", n: 2 },
            ],
            "tag",
          ],
          expected: [{ tag: "a", n: 1 }],
        },
        { args: [[], "id"], expected: [] },
        {
          args: [[{ v: 0 }, { v: "0" }, { v: false }, { v: 0 }], "v"],
          expected: [{ v: 0 }, { v: "0" }, { v: false }],
        },
      ],
    },
    {
      id: "balanced-brackets",
      title: "Balanced brackets",
      level: "junior",
      summary: "Check that every bracket closes in the right order.",
      prompt:
        "Return true when every `(`, `[` and `{` in the text is closed by its partner in the right order. Ignore all other characters.",
      entry: "isBalanced",
      starter: "function isBalanced(text) {\n  return false;\n}\n",
      cases: [
        { args: ["([]{})"], expected: true },
        { args: ["fn(a[0], { b: 1 })"], expected: true },
        { args: [""], expected: true },
        { args: ["([)]"], expected: false },
        { args: ["(("], expected: false },
        { args: ["}{"], expected: false },
      ],
    },
    {
      id: "group-anagrams",
      title: "Group anagrams",
      level: "mid",
      summary: "Collect words that use the same letters.",
      prompt:
        "Group the words that are anagrams of each other. Order the groups by the first appearance of a member, and keep the input order inside each group.",
      entry: "groupAnagrams",
      starter: "function groupAnagrams(words) {\n  return [];\n}\n",
      cases: [
        {
          args: [["eat", "tea", "tan", "ate", "nat", "bat"]],
          expected: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]],
        },
        { args: [[]], expected: [] },
        { args: [["a"]], expected: [["a"]] },
        { args: [["aab", "abb", "aba"]], expected: [["aab", "aba"], ["abb"]] },
        { args: [["x", "x"]], expected: [["x", "x"]] },
      ],
    },
    {
      id: "merge-intervals",
      title: "Merge intervals",
      level: "mid",
      summary: "Join the ranges that overlap or touch.",
      prompt:
        "Each interval is `[start, end]` with start <= end. Merge intervals that overlap or touch, and return them sorted by start.",
      entry: "mergeIntervals",
      starter: "function mergeIntervals(intervals) {\n  return intervals;\n}\n",
      cases: [
        {
          args: [
            [
              [8, 10],
              [1, 3],
              [2, 6],
            ],
          ],
          expected: [
            [1, 6],
            [8, 10],
          ],
        },
        {
          args: [
            [
              [1, 4],
              [4, 5],
            ],
          ],
          expected: [[1, 5]],
        },
        {
          args: [
            [
              [1, 10],
              [2, 3],
            ],
          ],
          expected: [[1, 10]],
        },
        { args: [[]], expected: [] },
        {
          args: [
            [
              [10, 20],
              [2, 3],
              [1, 1],
            ],
          ],
          expected: [
            [1, 1],
            [2, 3],
            [10, 20],
          ],
        },
      ],
    },
  ],
};
