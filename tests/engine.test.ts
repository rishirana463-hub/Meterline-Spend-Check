import assert from "node:assert/strict";
import test from "node:test";
import { modelById } from "../src/lib/catalog";
import { analyseLine, calculate, costs, listCharges, orderedLevers } from "../src/lib/engine";
import { sample, type Line } from "../src/lib/workload";

const near = (value: number, expected: number) => assert.ok(Math.abs(value - expected) < 1e-8, value + " ≠ " + expected);
const standard: Line = { model:"gpt-6.3-astra", requests:1_000_000, input:2000, output:100, task:"code", quality:"frontier", prefix:0, batch:0 };

test("monthly baseline applies different input and output prices", () => {
  near(costs(modelById(standard.model), standard).list, 20_000);
});
test("itemized charges reconcile to the report before savings", () => {
  const rows = sample.map(line => listCharges(modelById(line.model), line));
  near(rows[0].input, 1856);
  near(rows[0].output, 720);
  near(rows.reduce((sum, row) => sum + row.input + row.output, 0), calculate(sample).current);
});
test("the live estimate uses the same long-context boundary as the report", () => {
  const model = modelById(standard.model);
  assert.ok(model.long);
  for (const input of [model.long.above, model.long.above + 1]) {
    const line = { ...standard, input };
    const charges = listCharges(model, line);
    assert.equal(charges.rates, input === model.long.above ? model.rates : model.long.rates);
    near(charges.total, calculate([line]).current);
  }
});
test("frontier quality gates all direct comparison options", () => {
  const result = analyseLine(standard);
  assert.ok(result.options.length > 0);
  assert.ok(result.options.every((option) => option.tier === "Frontier"));
  assert.equal(result.routing, null);
});
test("an equal-list-price switch can lower the bill after caching", () => {
  const result = analyseLine({
    ...standard, model: "claude-opus-5.6", requests: 10_000, input: 10_000, output: 0,
    task: "chat", prefix: 100,
  });
  assert.equal(result.recommended, "Gemini Carbon");
  near(result.baseline, 400);
  near(result.beforeCommitment, 96);
  near(result.baseline - result.optimized, Object.values(result.levers).reduce((sum, value) => sum + value, 0));
});
test("a current model below the selected quality floor does not earn modeled savings without a qualifying plan", () => {
  const result = analyseLine({ ...standard, model: "ministral-3b-2512", task: "chat" });
  assert.equal(result.recommended, "No qualifying savings plan");
  assert.ok(result.options.length > 0);
  assert.ok(result.options.every(option => option.tier === "Frontier"));
  near(result.baseline, result.optimized);
  assert.ok(Object.values(result.levers).every(amount => amount === 0));
});
test("model options cannot exceed their context or output limits", () => {
  const result = analyseLine({ ...standard, quality:"economy", input:500_000, output:100_000 });
  assert.ok(result.options.length > 0);
  for (const option of result.options) {
    const model = modelById(option.id);
    assert.ok(model.context >= 600_000 && model.maxOutput >= 100_000);
  }
});
test("short prefix and cold single-request traffic earn no cache savings", () => {
  const model = modelById(standard.model);
  const short = costs(model, { ...standard, prefix:40 });
  near(short.cached, short.list);
  const cold = costs(model, { ...standard, requests:1, prefix:100 });
  near(cold.cached, cold.list);
});
test("provider cache writes and reads are charged on the repeated prefix", () => {
  const result = costs(modelById(standard.model), { ...standard, prefix:75, batch:50 });
  near(result.cached, 1500 * (0.8 * 0.4 + 0.2 * 10) + 500 * 8 + 100 * 40);
  near(result.final, result.cached * .75);
});
test("Groq batch does not multiply its 50% cache discount", () => {
  const line = { ...standard, model:"openai/gpt-oss-120b", prefix:100, batch:100 };
  const result = costs(modelById(line.model), line);
  near(result.final, result.list / 2);
});
test("long context prices replace short prices for the full request", () => {
  near(costs(modelById(standard.model), { ...standard, input:300_000 }).list, 300_000 * 16 + 100 * 60);
});
test("switching and routing are exclusive and reported levers reconcile", () => {
  const report = calculate(sample);
  assert.ok(report.levers.model > 0);
  for (const item of report.details) {
    assert.ok(!(item.levers.model > 0 && item.levers.routing > 0));
    near(item.baseline - item.optimized, Object.values(item.levers).reduce((a, b) => a + b));
    near(item.levers.commitment, item.beforeCommitment * .2);
  }
  near(Object.values(report.levers).reduce((a, b) => a + b), report.current - report.optimized);
  near(report.annual, report.monthly * 12);
});
test("routing can win when only the easy lane can use an economy model", () => {
  const result = analyseLine({ ...standard, model:"mistral-small-4", quality:"balanced", task:"summary", batch:100 });
  assert.ok(result.routing?.applied);
  assert.equal(result.routing.share, .25);
  assert.equal(result.levers.model, 0);
  assert.ok(result.levers.routing > 0);
});

test("Mistral models with no official cache price earn no cache savings", () => {
  for (const id of ["mistral-small-4", "ministral-3b-2512"]) {
    const line = { ...standard, model:id, prefix:100 };
    const result = costs(modelById(id), line);
    near(result.cached, result.list);
  }
});
test("preview offers cannot enter automatic comparison or easy-lane plans", () => {
  const result = analyseLine({ ...standard, quality:"economy", task:"summary", input:1000 });
  assert.ok(result.options.every(option => !modelById(option.id).preview));
  assert.ok(!result.recommended.includes("Mistral 5"));
  assert.ok(!result.recommended.includes("Qwen 3.8"));
});
test("Astra and Sol enforce their separate maximum input size", () => {
  for (const id of ["gpt-6.3-astra", "gpt-6.2-sol"]) {
    const result = analyseLine({ ...standard, quality:"economy", input:922_001, output:1, model:"gpt-6-luna" });
    assert.ok(!result.options.some(option => option.id === id));
  }
});

test("published JSONB snapshots retain the intended lever display order", () => {
  const reordered = { batch:10, cache:5, model:50, commitment:4, routing:0 };
  assert.deepEqual(orderedLevers(reordered), [["model",50],["routing",0],["cache",5],["batch",10],["commitment",4]]);
});
