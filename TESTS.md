# Tests

Run `npm test` after `npm ci`. The suite uses the Node test runner through tsx.

| File | Case |
|---|---|
| tests/engine.test.ts | Monthly baseline uses independent input and output rates. |
| tests/engine.test.ts | Itemized input and output charges reconcile to a multi-workload report. |
| tests/engine.test.ts | The live bill and report agree at and above the long-context threshold. |
| tests/engine.test.ts | Frontier quality filters comparisons and disables easy-lane routing. |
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

## Redesign checks on 2026-12-26

The local production build was reviewed on desktop and in 390px and 320px frames. Checks covered the itemized estimate, invalid and incomplete entries, the eight-workload limit, draft restoration, the example report, pricing disclosures, local report links and email fallback. AI extraction and a failed link request used local fixtures. Automated axe checks on the calculator, pricing, and example report found no WCAG 2.0 or 2.1 A/AA violations in the scanned states. These checks do not establish full accessibility conformance.

## Earlier prototype

On 2026-12-22, local production-build checks in Chrome passed at 1440 and 390 pixels. Coverage included first visit, example loading, restored state after reload, disabled AI fallback, calculation, lead persistence, separate-context report access, Open Graph PNG, Twitter/X tags and horizontal overflow. The API refused an ineligible alert signup and a lead for a nonexistent report.

Local Lighthouse mobile scores were 96 performance, 100 accessibility and 100 best practices on the landing page. The example report scored 99, 100 and 100 respectively. A deployed URL, hosted Postgres, live OpenAI intake and live Resend delivery are pending verification.
