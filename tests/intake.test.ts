import assert from "node:assert/strict";
import test from "node:test";
import { intakeInput, intakeOutput, sample, workload } from "../src/lib/workload";

const known = { ...sample[0], inferred: ["task", "batch"] };
test("valid intake includes multiple rows and unknown fields remain empty", () => {
  const parsed = intakeOutput.parse({ lines: [known, { ...known, input:null, model:null }] });
  assert.equal(parsed.lines[1].input, null);
  assert.deepEqual(parsed.lines[0].inferred, ["task", "batch"]);
});
test("invalid model IDs, numeric strings, and out-of-range percentages are rejected", () => {
  for (const patch of [{model:"made-up"}, {requests:"40000"}, {prefix:101}]) {
    assert.equal(intakeOutput.safeParse({lines:[{ ...known, ...patch }]}).success, false);
  }
});
test("extra keys, missing keys and overlong intake are rejected", () => {
  assert.equal(intakeOutput.safeParse({lines:[{...known, company:"Private"}]}).success, false);
  assert.equal(intakeOutput.safeParse({lines:[{...known, batch:undefined}]}).success, false);
  assert.equal(intakeInput.safeParse({description:"x".repeat(1601)}).success, false);
});
test("report schema refuses unreviewed nulls and contact data", () => {
  assert.equal(workload.safeParse([{...sample[0], input:null}]).success, false);
  assert.equal(workload.safeParse([{...sample[0], email:"someone@example.com"}]).success, false);
  assert.ok(workload.safeParse(sample).success);
});
