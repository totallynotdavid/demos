import { expect, test } from "bun:test";
import { deflateRawSync } from "node:zlib";

import { decodeProof, encodeProof, MAX_CODE } from "../src/proof.ts";

const proof = {
  challenge: "base58",
  name: "Ada Ñ 🧪",
  code: 'function encodeBase58() {\n  return "ü";\n}\n',
};
const pack = (value: unknown) =>
  deflateRawSync(JSON.stringify(value)).toString("base64url");

test("a proof survives the link", async () => {
  const payload = await encodeProof(proof);
  expect(payload).toMatch(/^[\w-]+$/);
  expect(await decodeProof(payload)).toEqual(proof);
});

test("the longest solution fits", async () => {
  const long = { ...proof, code: "\u0001".repeat(MAX_CODE) };
  expect(await decodeProof(await encodeProof(long))).toEqual(long);
});

test("limits apply when writing", async () => {
  await expect(encodeProof({ ...proof, name: "  " })).rejects.toThrow("name");
  await expect(
    encodeProof({ ...proof, code: "x".repeat(MAX_CODE + 1) }),
  ).rejects.toThrow("characters");
});

test.each([
  ["text that is not base64", "!!!", "damaged"],
  ["bytes that are not compressed", "aGVsbG8", "damaged"],
  ["a cut link", pack({ v: 1, ...proof }).slice(0, 12), "damaged"],
  ["null", pack(null), "missing"],
  ["a missing field", pack({ v: 1, name: "a", code: "" }), "missing"],
  ["a newer format", pack({ v: 2, ...proof }), "unknown format"],
  [
    "an oversized solution",
    pack({ ...proof, code: "x".repeat(30_000) }),
    "can",
  ],
  ["a compression bomb", pack("x".repeat(20_000_000)), "too much data"],
])("%s is refused", async (_, payload, reason) => {
  await expect(decodeProof(payload)).rejects.toThrow(reason);
});
