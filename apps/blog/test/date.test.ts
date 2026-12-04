import { expect, test } from "bun:test";

import { formatPostDate } from "../src/lib/utils/date";

test("a post keeps its day west of UTC", () => {
  const zone = process.env.TZ;
  process.env.TZ = "America/Lima";
  try {
    expect(formatPostDate("2025-08-10")).toBe("August 10, 2025");
  } finally {
    process.env.TZ = zone;
  }
});
