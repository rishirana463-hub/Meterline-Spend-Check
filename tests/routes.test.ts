import assert from "node:assert/strict";
import test from "node:test";
import { POST as intake } from "../src/app/api/intake/route";
import { POST as publish } from "../src/app/api/reports/route";
import { POST as lead } from "../src/app/api/leads/route";
import { getReport } from "../src/server/reports";
import { db } from "../src/server/db";
import { chargedCents, dailyBudgetCents, reserveIntake } from "../src/server/intake-budget";
import { sample, sampleDescription } from "../src/lib/workload";

const request = (endpoint: string, body: unknown, ip = "test-ip") => new Request("http://localhost/api/" + endpoint, {
  method: "POST", headers: { "content-type": "application/json", "x-test-ip": ip }, body: JSON.stringify(body),
});
function environment() {
  process.env.LOCAL_DB_DIR = "memory://";
  process.env.TRUSTED_IP_HEADER = "x-test-ip";
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;
  delete process.env.OPENAI_API_KEY;
  delete process.env.RESEND_API_KEY;
  delete process.env.REPORT_FROM;
}

test("intake disabled and over-limit input return manual-safe errors without contacting provider", async () => {
  environment();
  const off = await intake(request("intake", { description: sampleDescription }));
  assert.equal(off.status, 503);
  assert.match((await off.json()).error, /manual/i);
  assert.equal((await intake(request("intake", { description: "x".repeat(1601) }))).status, 422);
  assert.equal((await intake(request("intake", { description: "x".repeat(9000) }))).status, 413);
});

test("intake route validates successful, malformed, incomplete and timeout provider responses; caps attempts", async () => {
  environment();
  process.env.OPENAI_API_KEY = "local-fixture-not-a-real-key";
  const original = globalThis.fetch;
  let calls = 0;
  const result = { lines: [{ ...sample[0], inferred:["task"] }] };
  const provider = (data: unknown, status = "completed") => Response.json({ status, output: [{ type:"message", content:[{ type:"output_text", text:JSON.stringify(data) }] }] });
  globalThis.fetch = async (url, init) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.service_tier, "default");
    assert.equal(body.max_output_tokens, 2300);
    assert.ok(init?.signal);
    calls++;
    if (calls === 1) return provider(result);
    if (calls === 2) return provider({ lines:[{ ...result.lines[0], requests:"invalid" }] });
    if (calls === 3) return provider(result, "incomplete");
    if (calls === 4) throw new DOMException("Fixture timeout", "TimeoutError");
    return provider(result);
  };
  try {
    const send = (ip: string) => intake(request("intake", { description:sampleDescription }, ip));
    const first = await send("intake-a");
    assert.equal(first.status, 200);
    assert.deepEqual(await first.json(), result);
    for (let i = 0; i < 3; i++) {
      const response = await send("intake-a");
      assert.equal(response.status, 503);
      assert.match((await response.json()).error, /manual/i);
    }
    const remaining = Math.floor(dailyBudgetCents / chargedCents) - 4;
    const rest = await Promise.all(Array.from({length:remaining + 3}, (_,i) => send("intake-b-" + i)));
    assert.equal(rest.filter(r => r.status === 200).length, remaining);
    assert.equal(rest.filter(r => r.status === 429).length, 3);
    assert.equal(calls * chargedCents, 480);
    assert.equal(await reserveIntake(), false);
    // Expire old attempts in this isolated database to exercise the rolling window.
    const connection = await db();
    await connection.query("UPDATE rolling_intake_budget SET attempts = ARRAY[now() - interval '25 hours']");
    assert.equal(await reserveIntake(), true);
    // First IP already made four attempts. Four more hit its hourly limit while
    // the refreshed rolling global allowance still has capacity.
    for (let i = 0; i < 4; i++) assert.equal((await send("intake-a")).status, 200);
    const limited = await send("intake-a");
    assert.equal(limited.status, 429);
    assert.match((await limited.json()).error, /intake limit/i);
    assert.equal((await send("different-ip")).status, 200);
  } finally {
    globalThis.fetch = original;
    delete process.env.OPENAI_API_KEY;
  }
});

test("reports are unique, computed server-side, and separate from persisted leads and email", async () => {
  environment();
  const first = await publish(request("reports", sample, "report-test"));
  const second = await publish(request("reports", sample, "report-test"));
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  const { id, path } = await first.json();
  assert.notEqual(id, (await second.json()).id);
  assert.equal(path, "/r/" + id);
  const snapshot = await getReport(id);
  assert.ok(snapshot && snapshot.report.monthly > 1000);
  assert.equal(snapshot.report.details.length, sample.length);
  const contact = { reportId:id, email:"fixture@example.test", company:"Fixture company", role:"Engineer", spendBand:"2k-10k", intent:"report" };
  const offline = await lead(request("leads", contact, "lead-test"));
  assert.equal(offline.status, 200);
  assert.equal((await offline.json()).emailSent, false);
  assert.equal((await lead(request("leads", {...contact, intent:"alerts"}, "lead-test"))).status, 422);
  const original = globalThis.fetch;
  process.env.RESEND_API_KEY = "local-fixture-not-a-real-key";
  process.env.REPORT_FROM = "fixtures@example.test";
  let calls = 0;
  globalThis.fetch = async (url, init) => {
    assert.equal(url, "https://api.resend.com/emails");
    const body = JSON.parse(String(init?.body));
    assert.deepEqual(body.to, [contact.email]);
    assert.match(body.text, new RegExp(path));
    calls++;
    return Response.json({ id:"fixture-id" });
  };
  try {
    const emailed = await lead(request("leads", contact, "lead-test"));
    assert.equal(emailed.status, 200);
    assert.equal((await emailed.json()).emailSent, true);
    const duplicate = await lead(request("leads", contact, "lead-test"));
    assert.equal((await duplicate.json()).emailSent, true);
    assert.equal(calls, 1);
    const rows = (await (await db()).query<{ email:string }>("SELECT email FROM leads WHERE report_id = $1", [id])).rows;
    assert.deepEqual(rows, [{email:contact.email}]);
    const json = JSON.stringify(await getReport(id));
    assert.ok(!json.includes(contact.email) && !json.includes(contact.company));
    const other = {...contact, intent:"report", email:"second@example.test"};
    for (let i = 0; i < 4; i++) await lead(request("leads", contact, "lead-test"));
    assert.equal((await lead(request("leads", other, "lead-test"))).status, 429);
  } finally {
    globalThis.fetch = original;
    delete process.env.RESEND_API_KEY;
    delete process.env.REPORT_FROM;
  }
});
