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

Manual inputs live in a versioned local-storage draft. The optional intake sends one bounded description to the server and gets back a validated array of draft fields. Unknown fields stay blank. Inferred fields carry an editable marker. The visitor must calculate explicitly.

The deterministic engine prices standard input/output, then builds eligible alternatives from documented task and context rules. It compares the current setup, full model switch and 25% easy-traffic routing for suitable tasks. The selected mix determines cache and batch economics. The hypothetical 20% commitment discount applies to the remaining bill. Every chart bar is the difference between consecutive costs.

Browser-only estimates stay local. Creating a link or saving a report validates raw workload lines on the server and recomputes numbers from the catalog. Postgres stores the immutable public snapshot behind a random UUID. The shared page, Open Graph image and Twitter/X tags use this snapshot. Names and contact details are outbound lead fields and live in a separate table. The app does not store the raw intake description.

## Stack

Next.js combines server-rendered share pages and preview metadata with narrowly scoped interactive components. TypeScript and Zod share contracts between the browser and server. PGlite keeps local setup to one npm install and uses the same SQL primitives as the hosted Postgres adapter. Hosted deployments configure persistent Postgres and apply the schema once. The app uses Resend’s HTTP API for transactional emails. CSS and server-rendered charts keep third-party client code small.

## Cost, latency and abuse controls

- Intake uses fixed GPT-6 Luna, with zero external tools, a 12-second provider timeout and a 2,300 output-token cap. Input is limited to 1,600 characters and its entire JSON body to 8 KiB.
- At $0.10/1M input and $0.50/1M output, an intentionally conservative envelope of 50,000 billed input tokens plus 2,300 billed output tokens is $0.00615 per attempt. This envelope includes the short static instructions and output schema. The app reserves $0.02 per attempt before sending, retains reservations through timeout and stops at 200 requests per UTC day, or $4/day reserved. There are no retries. Even if requests were billed across adjacent UTC days, 400 attempts at the conservative envelope total $2.46. The bound assumes the current model prices and a dedicated key used only by this app. Review the budget if the model, rate, request size or tool access changes.
- An atomic conditional PostgreSQL upsert enforces the global and per-client limits across instances. Intake allows 8/hour per IP, public report creation 30/hour, and contact forms 8/hour. Recipient email is independently limited to three attempts per UTC day. Public hosting must use a trusted proxy identity header. On local installs all traffic shares a single bucket.
- When budget, provider, or database fails, intake shows a manual fallback and keeps existing fields. Failed emails do not break a published report. Lead deduplication and Resend idempotency reduce duplicate messages during retries. The local environment can store leads with email delivery disabled.

## At 10,000 reports per day

Static landing content and versioned pricing can stay on the CDN. Move quotas to a dedicated shared service if the global row becomes a hot lock, preserving atomic reservation and fail-closed behavior. Keep Postgres for snapshots with time-partitioned auxiliary tables, daily quota cleanup, and alerts on pool saturation. An email outbox with idempotent queued delivery would keep lead latency stable during vendor incidents. Warm popular card images at the edge and measure conversion with anonymous events keyed by report ID. Watch report publish p95, provider failures, delivered-email rates, duplicate lead rates, and remaining daily AI reservations.
