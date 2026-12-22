import assert from "node:assert/strict";
import test from "node:test";
import { consume } from "../src/server/quota";

test("concurrent reservations never exceed the shared database budget", async () => {
  process.env.LOCAL_DB_DIR = "memory://";
  const outcomes = await Promise.all(Array.from({ length: 18 }, () => consume("test:daily", 20, 1440, 2)));
  assert.equal(outcomes.filter(Boolean).length, 10);
  assert.equal(await consume("test:daily", 20, 1440, 2), false);
});
