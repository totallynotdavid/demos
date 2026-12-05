/** One correct solution per challenge. Not part of the app. */
export const solutions: Record<string, string> = {
  "unique-by": `
function uniqueBy(items, key) {
  const seen = new Set();
  return items.filter((item) => !seen.has(item[key]) && seen.add(item[key]));
}`,
  "balanced-brackets": `
function isBalanced(text) {
  const open = [];
  const partner = { ")": "(", "]": "[", "}": "{" };
  for (const char of text) {
    if ("([{".includes(char)) open.push(char);
    else if (char in partner && open.pop() !== partner[char]) return false;
  }
  return open.length === 0;
}`,
  "group-anagrams": `
function groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const key = [...word].sort().join("");
    groups.set(key, [...(groups.get(key) ?? []), word]);
  }
  return [...groups.values()];
}`,
  "merge-intervals": `
function mergeIntervals(intervals) {
  const merged = [];
  for (const [start, end] of [...intervals].sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}`,
  "run-length": String.raw`
function decode(text) {
  let out = "";
  let count = "";
  for (let i = 0; i < text.length; i++) {
    let char = text[i];
    if (/\d/.test(char)) { count += char; continue; }
    if (char === "\\") {
      char = text[++i];
      if (char === undefined) return null;
    }
    out += char.repeat(count ? Number(count) : 1);
    count = "";
  }
  return count ? null : out;
}`,
  "lru-cache": `
function runCache(capacity, operations) {
  const cache = new Map();
  const out = [];
  for (const [kind, key, value] of operations) {
    const found = cache.get(key);
    if (kind === "get") out.push(found ?? -1);
    if (kind === "get" && found === undefined) continue;
    cache.delete(key);
    cache.set(key, kind === "put" ? value : found);
    if (cache.size > capacity) cache.delete(cache.keys().next().value);
  }
  return out;
}`,
  "build-order": `
function buildOrder(graph) {
  const order = [];
  const left = new Set(Object.keys(graph));
  while (left.size) {
    const next = [...left].filter((t) => graph[t].every((d) => !left.has(d))).sort()[0];
    if (next === undefined) return null;
    order.push(next);
    left.delete(next);
  }
  return order;
}`,
  "inverted-precedence": String.raw`
function evaluate(expression) {
  const tokens = expression.match(/\d+|[+*()]/g);
  let at = 0;
  const product = () => { let v = sum(); while (tokens[at] === "*") { at++; v *= sum(); } return v; };
  const sum = () => { let v = atom(); while (tokens[at] === "+") { at++; v += atom(); } return v; };
  const atom = () => {
    if (tokens[at] !== "(") return Number(tokens[at++]);
    at++;
    const v = product();
    at++;
    return v;
  };
  return product();
}`,
  "compact-u16": `
function encodeCompactU16(value) {
  const bytes = [];
  do {
    const low = value & 127;
    value >>= 7;
    bytes.push(value ? low | 128 : low);
  } while (value);
  return bytes;
}`,
  base58: `
function encodeBase58(bytes) {
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let number = bytes.reduce((n, byte) => n * 256n + BigInt(byte), 0n);
  let out = "";
  for (; number; number /= 58n) out = alphabet[Number(number % 58n)] + out;
  const first = bytes.findIndex((byte) => byte !== 0);
  return "1".repeat(first < 0 ? bytes.length : first) + out;
}`,
  "token-ledger": `
function runLedger(operations) {
  const soulbound = new Map();
  const balances = {};
  const rejected = [];
  const add = (key, amount) => {
    balances[key] = (balances[key] ?? 0) + amount;
    if (!balances[key]) delete balances[key];
  };
  operations.forEach(([kind, token, a, b, c], index) => {
    if (kind === "create") {
      if (soulbound.has(token)) rejected.push(index);
      else soulbound.set(token, a);
      return;
    }
    const amount = kind === "transfer" ? c : b;
    const from = kind === "mint" ? undefined : token + ":" + a;
    const to = kind === "mint" ? token + ":" + a : kind === "transfer" ? token + ":" + b : undefined;
    if (!soulbound.has(token) || amount < 1 || (from && (balances[from] ?? 0) < amount) || (kind === "transfer" && soulbound.get(token))) {
      rejected.push(index);
      return;
    }
    if (from) add(from, -amount);
    if (to) add(to, amount);
  });
  return { balances, rejected };
}`,
  "merkle-root": `
const hash = (text) => {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  return value.toString(16).padStart(8, "0");
};
function merkleRoot(leaves) {
  let level = leaves.map(hash);
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(hash(level[i] + (level[i + 1] ?? level[i])));
    level = next;
  }
  return level[0] ?? null;
}`,
};
