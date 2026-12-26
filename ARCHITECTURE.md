# Architecture

```mermaid
flowchart LR
    Visitor --> Form[Next.js form]
    Form --> Draft[(Browser draft)]
    Form -->|Optional description| Intake[POST /api/intake]
    Intake --> Quota[(Postgres quotas)]
    Intake --> OpenAI[OpenAI Responses API]
    OpenAI -->|Validated draft| Form
    Form --> Engine[Deterministic TypeScript engine]
    Engine --> Results[Instant private estimate]
    Results -->|Create link or save| Reports[POST /api/reports]
    Reports --> Engine
    Reports --> Snapshots[(Public report snapshots)]
    Snapshots --> Public[Public report and PNG]
    Results --> Leads[POST /api/leads]
    Leads --> Quota
    Leads --> Contacts[(Private contacts)]
    Leads --> Resend[Transactional link email]
```

## Data flow

Manual inputs live in a versioned local-storage draft. The optional intake sends one bounded description to the server and gets back a validated array of draft fields. Unknown fields stay blank. Inferred fields carry an editable marker. AI-populated drafts are persisted with a review-pending flag and no live bill calculation until the visitor reviews and explicitly calculates.

The deterministic engine prices standard input/output, then builds eligible alternatives from documented task and context rules. It compares the current setup, full model switch and 25% easy-traffic routing for suitable tasks. Direct options are ranked after cache and batch. A switch can raise list cost and still lower the final bill after those discounts. The chart records the signed cost difference at each step. The hypothetical 20% commitment discount applies to the remaining bill. If the current model falls below the chosen quality floor and no eligible plan reduces the list-price bill before commitment, the report preserves the baseline and shows zero savings for that workload.

Browser-only estimates stay local. Creating a link or saving a report validates raw workload lines on the server and recomputes numbers from the catalog. Postgres stores the immutable public snapshot behind a random UUID. The shared page, Open Graph image and Twitter/X tags use this snapshot. Names and contact details are outbound lead fields and live in a separate table. The app does not store the raw intake description.

## Stack

Next.js combines server-rendered share pages and preview metadata with narrowly scoped interactive components. TypeScript and Zod share contracts between the browser and server. PGlite keeps local setup to one npm install and uses the same SQL primitives as the hosted Postgres adapter. Hosted deployments configure persistent Postgres and apply the schema once. The app uses Resend’s HTTP API for transactional emails. CSS and server-rendered charts keep third-party client code small.

## Cost, latency and abuse controls

- Intake uses fixed GPT-6 Luna, with zero external tools, a 12-second provider timeout and a 2,300 output-token cap. Input is limited to 1,600 characters and its entire JSON body to 8 KiB.
- The Responses API explicitly requests standard service. Reserve the worst documented GPT-6 Luna context (1.05 million tokens at the highest long-context 12-hour cache-write price of $0.50/1M), plus 2,300 output tokens at $0.75/1M and a 10% uplift: $0.5794, rounded up to $0.60 per attempt. This deliberately overestimates even an entire context, rather than depending on a guessed tokenizer envelope. One conditional upsert in a shared Postgres row maintains a rolling 24-hour budget of $4.80 (eight reservations) using database time. No reservations are refunded, and no API request occurs when this allowance is exhausted. This bounds this application's standard model calls at today's published tariff, including concurrent instances and day-boundary attacks; use a dedicated key and update the bound before changing rates/model/service. No key usage by another app is covered. [Pricing](https://developers.openai.com/api/docs/pricing), [model context](https://developers.openai.com/api/docs/models/gpt-6-luna), [service tier](https://developers.openai.com/api/reference/resources/responses/methods/create).
- Atomic conditional PostgreSQL upserts enforce the global rolling and per-client fixed-window limits across instances. Intake allows 8/hour per IP, public report creation 30/hour, and contact forms 8/hour. Recipient email is independently limited to three attempts per UTC day. Public hosting must use a trusted proxy identity header. On local installs all traffic shares a single bucket.
- When budget, provider, or database fails, intake shows a manual fallback and keeps existing fields. Failed emails do not break a published report. Lead deduplication and Resend idempotency reduce duplicate messages during retries. The local environment can store leads with email delivery disabled.

## At 10,000 reports per day

Static landing content and versioned pricing can stay on the CDN. Move quotas to a dedicated shared service if the global row becomes a hot lock, preserving atomic reservation and fail-closed behavior. Keep Postgres for snapshots with time-partitioned auxiliary tables, daily quota cleanup, and alerts on pool saturation. An email outbox with idempotent queued delivery would keep lead latency stable during vendor incidents. Warm popular card images at the edge and measure conversion with anonymous events keyed by report ID. Watch report publish p95, provider failures, delivered-email rates, duplicate lead rates, and remaining daily AI reservations.
