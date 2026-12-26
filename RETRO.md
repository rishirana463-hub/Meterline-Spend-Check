# Retrospective

This is a draft of evidenced engineering notes prepared by Codex. Candidate reflections, ratings, and subsequent work remain open.

## 1. The hardest bug observed

The manual form could calculate and render a report. The first desktop browser run then stalled waiting for the call request confirmation. Inspecting the browser’s requests confirmed that publishing failed before the lead route ran. The report route had returned a generic 503, as intended for a visitor, while the UI retained the local estimate. Input validation was a plausible first suspect because the example contains multiple workloads and the browser and server validate separately. The same workload had passed the schema tests.

Calling PGlite directly in a fresh directory isolated the failure. The library could create the storage directory when its immediate parent existed but the default parent `.data` was absent. The database startup path now creates the target directory recursively and awaits PGlite initialization before running schema statements. This is why the browser flow includes creating a link and opening it in a separate context. In-memory quota tests alone could not exercise the file-system assumption. The production audit uncovered a different failure at that boundary. The live calculator and AI-off fallback worked, but publishing gave a generic 503. Supabase showed the four expected tables and enabled policies, so it was important to inspect the application runtime instead of editing SQL blindly. A diagnostic change logged only the bounded error code, revealing SELF_SIGNED_CERT_IN_CHAIN. The shared pooler requires the provider's private CA. Downloading the official Supabase root, supplying it as a server environment variable, and retaining certificate and hostname verification corrected the connection. A new public UUID opened in another tab, with a synthetic lead confirmed by querying the database. This failure demonstrates why a green local fixture cannot replace a real hosted smoke test.

## 2. A decision that changed

At the start, six providers with three models each looked like a straightforward catalog target. Checking live provider docs changed that assumption. DeepSeek’s current direct API exposes two distinct models. Other accepted names resolve to the same Flash model after retirement. Modeling an alias as a third tier would imply both a difference in capability and a difference in deployment choice that the direct API does not offer.

The catalog now clearly identifies benchmark and price evidence for both direct endpoints and includes a distinct DeepSeek checkpoint served by Together. This adds a real offering while making the change of host visible. A provider switch can affect privacy, latency, service terms, and access even when the model family appears unchanged. It was also useful to make provider positioning independent of the quality tier used by the engine. A provider’s flagship can be a strong balanced match for an application without automatically matching a stricter frontier floor on all tasks.

## 3. Prompt evolution and open evaluation

The brief’s support bot example calls the model GPT-4-class and describes a long system prompt without giving token counts. An intake that filled every field would be forced to turn the class name into a specific model and infer a number of tokens with no real baseline. An input like that would result in a precise-looking cost for inputs the user never gave. The current prompt allows missing values and distinguishes supported model IDs from descriptions of model families.

The prompt preserves explicit counts. It labels conversions, such as expected monthly requests from a weekly count, and bounded semantic decisions, such as treating an explicitly nightly job as batchable. The local validation tests cover the nullable shape, wrong model identifiers and improper numbers. This was a design review of an ambiguous input and a schema test. A live prompt evaluation with a provider key is still needed before describing actual model responses, prompt regressions, or changes in behavior.

## 4. Use of AI coding tools

Codex extracted the brief, drafted the initial implementation and copy, checked provider documentation, wrote and ran tests, and exercised the browser workflow. The candidate approved the product direction for a startup engineering audience using a support bot and a ticket-tagging example. This record should be updated with any further candidate work and AI use.

One example of AI-generated code needing correction was the embedded database startup. The initial implementation assumed the local database library would create missing parents. In-memory concurrency tests passed, while actual report publishing failed in a clean browser run. The underlying failure was isolated with a direct database initialization command and corrected in the application. Another assumption the work guards against is using browser-supplied estimate totals. The server accepts strict workload fields, calculates independently, and stores a snapshot. The customer interviews and the candidate’s judgment of the finished product require real input from the candidate.

## 5. Self-rating

Candidate ratings are pending. Add one reason each for discipline, code quality, design sense, problem-solving and product thinking based on the candidate’s own work.
