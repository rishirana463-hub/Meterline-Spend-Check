# Meterline Spend Check

Estimate an LLM API bill, compare credible alternatives and see how each pricing lever changes the total. Spend Check is for engineers and technical founders who need a starting point for reducing inference spend. This take-home prototype is for fictional Meterline.

## Demo and screenshots

- [Current design demo (42 seconds)](docs/spend-check-demo.webm)
- [Live production calculator](https://meterline-spend-check.vercel.app/)
- [Example report](https://meterline-spend-check.vercel.app/r/example)
- [Mobile Lighthouse report, 26 December 2026](https://pagespeed.web.dev/analysis/https-meterline-spend-check-vercel-app/qcypm4kmu8827o4pzv6y84?form_factor=mobile)

Production manual calculations, AI-off fallback, public reports and lead persistence are verified. Live OpenAI intake passed English, Hinglish and vague-input checks. Resend accepted a report email to the account owner using its onboarding sender. Sending to visitors requires a verified sender domain. See [production checks](PROMPTS.md#production-checks) and [model tier notes](MODEL_TIERS.md).

![Editable usage and itemized monthly bill](docs/screenshots/calculator.jpg)
![Example savings report with assumptions](docs/screenshots/example-report.jpg)
![Monthly estimate on a phone](docs/screenshots/mobile-estimate.jpg)

## Quick start

Use Node.js 22.13 or later and npm. On PowerShell with script execution restricted, run `npm.cmd` in place of `npm`.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000), edit the labeled example, or select **Clear** to start with empty fields. Choose **Load full example** for both simulated workloads. **Calculate savings** compares plans using the selected quality tier and workload assumptions. The local PGlite database persists public reports, leads and quota counters under `.data/meterline`. The example report is at [/r/example](http://localhost:3000/r/example). Use a test address under `example.test` for a local form demo without email enabled.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

### Environment

Copy `.env.example` to `.env.local` only to enable integrations or override defaults.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled Postgres URL for hosted or multi-instance deployment. When unset on a local machine, the app uses PGlite. |
| `DATABASE_CA_PEM` | Official provider root CA in PEM format, e.g. [Supabase CA certificate](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/database-token-access-for-trusted-partners#step-4-connect). Keeps certificate and hostname checks enabled. |
| `PUBLIC_ORIGIN` | Full origin for social previews and email links. Locally use `http://localhost:3000`. |
| `RATE_LIMIT_SECRET` | Stable secret for per-IP and recipient bucket identifiers. Required with hosted Postgres. |
| `OPENAI_API_KEY` | Dedicated OpenAI project key for optional intake. Manual estimation works without this key. |
| `RESEND_API_KEY`, `REPORT_FROM` | Resend key and verified sender. Lead storage and share links work without these settings. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional public scheduler. Without one, high-savings visitors can record a callback request. |
| `TRUSTED_IP_HEADER` | Optional outside Vercel. Configure only when your reverse proxy overwrites this header and blocks direct access. |
| `LOCAL_DB_DIR` | Optional data directory for local PGlite. |

### Deploy on Vercel

1. Import the repository as a Next.js project. Configure Node.js 22 or later.
2. Run [db/schema.sql](db/schema.sql) in the target Postgres database under the app’s schema owner. Use a dedicated database login (optional [least-privilege role](db/hosted-role.sql)) with a pooled TLS connection and set `DATABASE_URL`.
3. Set the production origin and service variables above. In the existing [Vercel project settings](https://vercel.com/jogger/meterline-spend-check/settings/environment-variables), add `OPENAI_API_KEY`, `RESEND_API_KEY` and `REPORT_FROM` to Production to enable intake and email. Use a dedicated OpenAI project key and a sender address on a verified Resend domain.
4. Redeploy after changing the production variables.
5. Open the production example report in a signed-out browser. Create a public link, verify its PNG, email a report to an address you control, test intake on a real key and run mobile Lighthouse on production.

## Decisions

1. **Use the LLM only to draft inputs.** Volumes reported per day can be converted to a monthly figure and flagged. Unknown model IDs and token counts stay empty until the user supplies them.
2. **Keep the cost engine pure.** Client and server use the same engine. The client can give an instant estimate while the server validates and recomputes published reports.
3. **Use task-specific quality floors.** Model size is separate from task suitability. Tier labels direct evaluation work and inherit uncertainty from public benchmark and vendor documentation.
4. **Compare three traffic plans before applying discounts.** Keeping, switching and routing compete on the cost after cache and batch. Committed capacity applies last to the residual.
5. **Publish explicit snapshots.** The public link carries the calculated result and pricing date. Contact details use a separate table, and later rate-card edits leave published numbers stable.

See [architecture](ARCHITECTURE.md), [tests](TESTS.md), [pricing sources](PRICING_SOURCES.md) and [model tiers](MODEL_TIERS.md).
