# Retrospective

Codex drafted the engineering notes from observed work. TODOs identify firsthand material the candidate still needs to supply.

## 1. The hardest bug you hit, and how you found it

When I tried the app, I didn’t see anything fail. The hardest bug recorded in the project was found and debugged by Codex during the production checks. The calculator could show an estimate, but saving it to a public link returned a 503. The estimate runs in the browser, so that part could work even while the deployed server couldn’t reach the database. Local tests used an embedded database and didn’t exercise the hosted connection.

The runtime log reported `SELF_SIGNED_CERT_IN_CHAIN`. The database fix in commit `66509a0` supplied the official Supabase certificate authority to the Postgres client and kept the normal certificate and hostname checks enabled. The production check then created a new report, opened the saved link in a separate request, and confirmed that a synthetic lead could be stored. The clearest evidence was the new report URL opening on the deployed site. That checked a part of the flow that a local estimate or green test run couldn’t cover.

## 2. A decision you reversed during the week

**TODO (candidate):** Identify the decision you made and what evidence changed your mind. The example below records an engineering change for you to review.

At the start, six providers with three models each looked like a straightforward catalog target. Checking live provider docs changed that assumption. DeepSeek’s current direct API exposes two distinct models. Other accepted names resolve to the same Flash model after retirement. Modeling an alias as a third tier would imply both a difference in capability and a difference in deployment choice that the direct API does not offer.

The catalog now clearly identifies benchmark and price evidence for both direct endpoints and includes a distinct DeepSeek checkpoint served by Together. This adds a real offering while making the change of host visible. A provider switch can affect privacy, latency, service terms, and access even when the model family appears unchanged. It was also useful to make provider positioning independent of the quality tier used by the engine. A provider’s flagship can be a strong balanced match for an application without automatically matching a stricter frontier floor on all tasks.

## 3. How your intake prompt evolved

**TODO (candidate and live verification):** Record an actual early prompt failure with the input, observed output and change that fixed it.

The brief’s support bot example calls the model GPT-4-class and describes a long system prompt without giving token counts. An intake that filled every field would be forced to turn the class name into a specific model and infer a number of tokens with no real baseline. An input like that would result in a precise-looking cost for inputs the user never gave. The current prompt allows missing values and distinguishes supported model IDs from descriptions of model families.

The prompt preserves explicit counts. It labels conversions, such as expected monthly requests from a weekly count, and bounded semantic decisions, such as treating an explicitly nightly job as batchable. The local validation tests cover the nullable shape, wrong model identifiers and improper numbers. This was a design review of an ambiguous input and a schema test. A live prompt evaluation with a provider key is still needed before describing actual model responses, prompt regressions, or changes in behavior.

## 4. Use of AI coding tools

**TODO (candidate):** Confirm your use of AI tools, the decisions you handled yourself, and an error you personally caught.

Codex extracted the brief, drafted the initial implementation and copy, checked provider documentation, wrote and ran tests, and exercised the browser workflow. The candidate approved the product direction for a startup engineering audience using a support bot and a ticket-tagging example. This record should be updated with any further candidate work and AI use.

One example of AI-generated code needing correction was the embedded database startup. The initial implementation assumed the local database library would create missing parents. In-memory concurrency tests passed, while actual report publishing failed in a clean browser run. The underlying failure was isolated with a direct database initialization command and corrected in the application. Another assumption the work guards against is using browser-supplied estimate totals. The server accepts strict workload fields, calculates independently, and stores a snapshot. The customer interviews and the candidate’s judgment of the finished product require real input from the candidate.

## 5. Self-rating

**TODO (candidate):** Supply a rating from 1 to 10 and one sentence of reasoning for each item. The finished answer should be 150–400 words.

- Discipline — TODO
- Code quality — TODO
- Design sense — TODO
- Problem-solving — TODO
- Product thinking — TODO
