# Tests

Run `npm test` after `npm ci`. The suite uses the Node test runner through tsx.

| File | Case |
|---|---|
| tests/engine.test.ts | Monthly baseline uses independent input and output rates. |
| tests/engine.test.ts | Itemized input and output charges reconcile to a multi-workload report. |
| tests/engine.test.ts | The live bill and report agree at and above the long-context threshold. |
| tests/engine.test.ts | Frontier quality filters comparisons and disables easy-lane routing. |
| tests/engine.test.ts | A same-list-price eligible model can win after caching and savings still reconcile. |
| tests/engine.test.ts | A below-floor current model gets zero savings if no qualifying option lowers the bill. |
| tests/engine.test.ts | Comparator enforces model context and output limits. |
| tests/engine.test.ts | Short prefixes and cold single requests do not receive impossible cache hits. |
| tests/engine.test.ts | OpenAI reads and writes apply to prefix only, then batch composes with that calculation. |
| tests/engine.test.ts | Groq batch and cache discounts do not stack. |
| tests/engine.test.ts | Long-context pricing changes the entire request’s rates. |
| tests/engine.test.ts | Model switch and routing are exclusive and all five bars reconcile to total savings. |
| tests/engine.test.ts | Easy-lane routing can win without a full model switch. |
| tests/intake.test.ts | Valid multi-line extraction preserves nulls and inferred markers. |
| tests/intake.test.ts | Unknown model IDs, numeric strings and invalid percentages fail validation. |
| tests/intake.test.ts | Extra or missing fields and an overlong description fail validation. |
| tests/intake.test.ts | Unreviewed nulls and contact data cannot enter public workload snapshots. |
| tests/quota.test.ts | Simultaneous claims share one atomic allowance and deny reservations past the cap. |
| tests/engine.test.ts | Mistral models without published cache rates accrue no cache savings. |
| tests/engine.test.ts | Preview offers are barred from automatic comparisons and routing. |
| tests/engine.test.ts | Astra and Sol separate maximum-input limits are enforced. |
| tests/engine.test.ts | Persisted JSONB objects retain the intended lever display order. |
| tests/routes.test.ts | AI-off and overlong requests return manual-safe errors. |
| tests/routes.test.ts | Covers fixture success, invalid and incomplete responses, and timeouts. Checks the shared rolling $4.80 cap, reservation expiry, and independent per-IP throttling. |
| tests/routes.test.ts | Unique server-generated reports, offline lead persistence, ineligible signup rejection, stubbed Resend delivery and deduplication, private contacts, and lead IP rate limit. |

The route tests use in-memory Postgres (PGlite) and stub outbound requests. On 2026-12-26 the two new engine regressions each failed on the old selection logic and all 25 tests passed with `npm test` after the fix. Live OpenAI inference and Resend delivery require separate verification.

## Redesign checks on 2026-12-26

The local production build was reviewed on desktop and in 390px and 320px frames. Checks covered the itemized estimate, invalid and incomplete entries, the eight-workload limit, draft restoration, the example report, pricing disclosures, local report links and email fallback. AI extraction and a failed link request used local fixtures. Automated axe checks on the calculator, pricing, and example report found no WCAG 2.0 or 2.1 A/AA violations in the scanned states. These checks do not establish full accessibility conformance.

## Earlier prototype

On 2026-12-22, local production-build checks in Chrome passed at 1440 and 390 pixels. Coverage included first visit, example loading, restored state after reload, disabled AI fallback, calculation, lead persistence, separate-context report access, Open Graph PNG, Twitter/X tags and horizontal overflow. The API refused an ineligible alert signup and a lead for a nonexistent report.

Local Lighthouse mobile scores were 96 performance, 100 accessibility and 100 best practices on the landing page. The example report scored 99, 100 and 100 respectively. A deployed URL, hosted Postgres, live OpenAI intake and live Resend delivery are pending verification.

## Production inspection on 2026-12-26

After deploying the plan-selection fix, production created and reopened three synthetic reports. They verified a same-list-price switch after caching, a workload with no qualifying savings plan, and a signed model-switch contribution. The latter displayed at 1440px and 390px without page overflow or browser console errors. Its Open Graph route returned a PNG. The live intake returned HTTP 503 with the expected manual fallback. A fresh mobile Lighthouse run measured 97 performance, 100 accessibility and 100 best practices.

### Mobile performance follow-up

Three runs against the same production assets scored 82, 98 and 97 for performance, with 100 for accessibility and best practices each time. The low run recorded 740 ms of total blocking time, versus 153 and 205 ms in the other runs. Its largest initial-document task took 513 ms. Style and layout work totaled 1,413 ms, versus 845 and 950 ms in the other runs. The low run's first and largest contentful paints were both about 0.9 seconds, with zero layout shift. All three fetched 19 resources and the same script assets. The saved reports identify main-thread work as the cause of the score drop, with insufficient trace detail to identify a specific source line.

A follow-up trace on the same deployment scored 99 for performance with 120 ms total blocking time. On the main renderer thread, the longest layout event measured 145 ms and the longest task measured 159 ms in that trace. The 82-point result did not recur in that capture. This supports profiling layout and script execution when the dip recurs, but does not identify a reproducible application defect.

Vercel production is reachable at https://meterline-spend-check.vercel.app/. The public home calculated the two-workload synthetic example at $4,656.00 baseline, $44.96 modeled bill, and $4,611.04/month modeled savings, flagged as unusually large. A disabled intake displayed the manual fallback. The public example page contained the correct Open Graph and Twitter/X tags, and its 1200x630 image displayed the same savings and caution. A live create-link attempt initially failed with SELF_SIGNED_CERT_IN_CHAIN; verified Supabase's official private root certificate and configured TLS hostname/certificate validation with that root. After redeployment, published [a synthetic QA report](https://meterline-spend-check.vercel.app/r/d06b1833-373d-40e8-ae0d-b03c9f9037ce) and opened it in another tab. Its actual per-report PNG and metadata matched. The offline lead form saved one QA contact, confirmed with a restricted Supabase query; the public page did not render its address. Email delivery was unavailable as expected without Resend. The low-savings scenario displayed the honest under-$50 note and price-drop signup.

[Google PageSpeed Insights mobile Lighthouse](https://pagespeed.web.dev/analysis/https-meterline-spend-check-vercel-app/qcypm4kmu8827o4pzv6y84?form_factor=mobile) reported 100 performance, 100 accessibility and 100 best practices at 12:48 PM IST on December 26 using Lighthouse 13.9.0, Moto G Power emulation and slow 4G. These are observed lab scores for the production landing page, not field metrics or guarantees of every state.
