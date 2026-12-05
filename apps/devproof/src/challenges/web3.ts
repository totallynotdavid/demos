import type { Track } from "./types.ts";

export const web3: Track = {
  id: "web3",
  title: "Web3 building blocks",
  goal: "Learn a new stack",
  challenges: [
    {
      id: "compact-u16",
      title: "Compact-u16",
      level: "junior",
      summary: "Encode a length the way Solana transactions do.",
      prompt:
        "Encode a number from 0 to 65535 as compact-u16: 7 bits per byte, least significant group first, with the high bit set on every byte except the last. Return an array of bytes.",
      entry: "encodeCompactU16",
      starter: "function encodeCompactU16(value) {\n  return [];\n}\n",
      cases: [
        { args: [0], expected: [0] },
        { args: [127], expected: [127] },
        { args: [128], expected: [128, 1] },
        { args: [255], expected: [255, 1] },
        { args: [16383], expected: [255, 127] },
        { args: [16384], expected: [128, 128, 1] },
        { args: [65535], expected: [255, 255, 3] },
      ],
    },
    {
      id: "base58",
      title: "Base58 encoder",
      level: "mid",
      summary: "Turn bytes into the alphabet used for addresses.",
      prompt:
        "Encode an array of bytes in base58 with the Bitcoin alphabet `123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz`. Read the bytes as one big-endian number, and write one `1` for every leading zero byte.",
      entry: "encodeBase58",
      starter: 'function encodeBase58(bytes) {\n  return "";\n}\n',
      cases: [
        { args: [[]], expected: "" },
        { args: [[0]], expected: "1" },
        { args: [[57]], expected: "z" },
        { args: [[58]], expected: "21" },
        { args: [[0, 0, 1]], expected: "112" },
        {
          args: [[72, 101, 108, 108, 111, 32, 87, 111, 114, 108, 100, 33]],
          expected: "2NEpo7TZRRrLZSi2U",
        },
      ],
    },
    {
      id: "token-ledger",
      title: "Token ledger",
      level: "mid",
      summary: "Apply token operations and enforce soulbound rules.",
      prompt:
        'Apply the operations in order: `["create", token, soulbound]`, `["mint", token, to, amount]`, `["transfer", token, from, to, amount]` and `["burn", token, from, amount]`. Reject an operation that creates an existing token, names an unknown one, uses an amount below 1, spends more than the balance, or transfers a soulbound token. Return `{ balances, rejected }`: balances keyed `"token:account"` without zero entries, and the indexes of rejected operations.',
      entry: "runLedger",
      starter:
        "function runLedger(operations) {\n  return { balances: {}, rejected: [] };\n}\n",
      cases: [
        {
          args: [
            [
              ["create", "gold", false],
              ["mint", "gold", "ana", 10],
              ["transfer", "gold", "ana", "bo", 4],
            ],
          ],
          expected: {
            balances: { "gold:ana": 6, "gold:bo": 4 },
            rejected: [],
          },
        },
        {
          args: [
            [
              ["create", "badge", true],
              ["mint", "badge", "ana", 1],
              ["transfer", "badge", "ana", "bo", 1],
              ["burn", "badge", "ana", 1],
            ],
          ],
          expected: { balances: {}, rejected: [2] },
        },
        {
          args: [
            [
              ["mint", "gold", "ana", 1],
              ["create", "gold", false],
              ["create", "gold", true],
              ["mint", "gold", "ana", 0],
              ["mint", "gold", "ana", 5],
              ["burn", "gold", "ana", 6],
              ["transfer", "gold", "ana", "ana", 5],
            ],
          ],
          expected: { balances: { "gold:ana": 5 }, rejected: [0, 2, 3, 5] },
        },
      ],
    },
    {
      id: "merkle-root",
      title: "Merkle root",
      level: "senior",
      summary: "Fold a list of leaves into a single hash.",
      prompt:
        "Hash with 32-bit FNV-1a over the character codes (offset 2166136261, prime 16777619), written as 8 lowercase hex digits. Hash every leaf. Then hash each pair of neighbours joined as text, repeating the last hash of a level with an odd count, until one remains. Return it, or null for no leaves. Leaves are ASCII.",
      entry: "merkleRoot",
      starter: "function merkleRoot(leaves) {\n  return null;\n}\n",
      cases: [
        { args: [[]], expected: null },
        { args: [["a"]], expected: "e40c292c" },
        { args: [["a", "b"]], expected: "403816d2" },
        { args: [["a", "b", "c"]], expected: "6a4a49b2" },
        { args: [["tx1", "tx2", "tx3", "tx4", "tx5"]], expected: "ea06c691" },
      ],
    },
  ],
};
