# Model tiers

The table maps each model to a provisional task quality tier. Frontier means a demanding workload should evaluate against the strongest published general or task-specific candidates. Balanced means a documented fit for ordinary production tasks with representative evaluation. Economy means the lowest-cost candidate is suitable for a limited pilot. These labels reflect judgment on provider documentation and benchmarks, with weaker public comparisons for extraction, summarisation and grounded Q&A than for coding and reasoning.

| Model | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic | Evidence and trade-off |
|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | Strong for difficult coding and reasoning. High output cost. [Evidence](https://developers.openai.com/api/docs/models/gpt-6.3-astra) |
| GPT-6.2 Sol | Balanced | Balanced | Balanced | Frontier | Balanced | Balanced | General-purpose model with strong coding. Test long-horizon agents. [Evidence](https://developers.openai.com/api/docs/models/gpt-6.2-sol) |
| GPT-6 Luna | Economy | Balanced | Economy | Economy | Economy | Economy | Low token cost for focused jobs. Evaluate ambiguous inputs. [Evidence](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Claude Fable 5.2 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | Designed for demanding reasoning. Higher cost for routine work. [Evidence](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Claude Opus 5.6 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | Suited to long-running agentic coding. Expensive for short tasks. [Evidence](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Claude Sonnet 5.6 | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Balance of speed and reasoning. Validate edge cases before switching. [Evidence](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Claude Haiku 5.5 | Economy | Balanced | Economy | Economy | Economy | Economy | Good fit for classification and extraction. Long prompts cost more. [Evidence](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Gemini Carbon | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | Top Gemini reasoning tier. Higher output cost. [Evidence](https://aistudio.google.com/docs/models/gemini-4-carbon) |
| Gemini Neon | Balanced | Balanced | Balanced | Frontier | Balanced | Balanced | Strong coding and long context. Test quality on your specific data. [Evidence](https://aistudio.google.com/docs/models/gemini-4-neon) |
| Gemini Hydrogen | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Lightest Gemini 4 option. Compare with smaller models for repetitive jobs. [Evidence](https://aistudio.google.com/docs/models/gemini-4-hydrogen) |
| Mistral Large 4 | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Mistral’s flagship generalist. Benchmark regulated or ambiguous tasks. [Evidence](https://mistral.ai/news/mistral-large-4/) |
| Mistral Small 4 | Balanced | Balanced | Balanced | Balanced | Balanced | Economy | Economical generalist. More validation needed for multi-step agents. [Evidence](https://mistral.ai/news/mistral-small-4/) |
| Mistral 5 Flash | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Long-context coding and agents in public preview. Confirm production availability. [Evidence](https://mistral.ai/news/mistral-5/) |
| Mistral 5 Nano | Economy | Balanced | Economy | Economy | Economy | Economy | Fast, compact model in public preview. Validate complex and ambiguous work. [Evidence](https://mistral.ai/news/mistral-5/) |
| Ministral 3 3B | Economy | Economy | Economy | Economy | Economy | Economy | Compact edge model for constrained tasks. Test difficult cases and multilingual data. [Evidence](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek V4 Pro | Balanced | Balanced | Balanced | Frontier | Balanced | Frontier | Strong coding and agentic tasks. The estimate uses peak rates. [Evidence](https://api-docs.deepseek.com/news/news260424/) |
| DeepSeek V4.1 Flash | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Economical long context. The estimate uses peak rates. [Evidence](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek Flash 1017 (Together) | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Distinct October checkpoint, served by Together. Confirm data residency and latency. [Evidence](https://docs.together.ai/docs/serverless/models) |
| Qwen 3.8 27B | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Open-weight coder in Groq preview. Confirm production availability. [Evidence](https://console.groq.com/docs/model/qwen/qwen3.8-27b) |
| GPT-OSS 120B | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced | Open-weight reasoning with fast inference. Test specialised tasks. [Evidence](https://console.groq.com/docs/model/openai/gpt-oss-120b) |
| GPT-OSS 20B | Economy | Balanced | Economy | Economy | Economy | Economy | Fast, small open-weight model. Validate reasoning on outliers. [Evidence](https://console.groq.com/docs/model/openai/gpt-oss-20b) |

## How individual task placements were judged

Each row links the model documentation, release announcement, or hosted model card used for the placements. Task cells express conservative product judgment, not measured equivalence or certification. A high headline benchmark score does not establish model fit for extraction, grounded answers, or your own data.

- **Chat and summarisation:** general-purpose and frontier placements use the vendor's general instruction-following and reasoning positioning; small models are economy unless marketed as broadly capable (Gemini Hydrogen, DeepSeek Flash). Check response quality and completeness on the target distribution.
- **Classification/extraction:** models marketed for structured, bounded tasks (Luna, Haiku, Mistral Nano, GPT-OSS 20B) get balanced for ordinary extraction; Ministral remains economy for simple labels. This assumes strict output validation and a representative accuracy test, not published identical extraction scores.
- **Coding:** Astra, Fable, Opus, Carbon, Sol, Neon and DeepSeek Pro get frontier based on coding or advanced reasoning positioning in their linked pages; the other generalist models get balanced, the smallest economy. Validate compile/test results, not just perceived correctness.
- **RAG/Q&A:** generalist instruction-following and context support inform the tier. The table does not claim context length alone guarantees factual grounding; evaluate citation/answer correctness and refusal on unanswerable queries.
- **Agentic:** DeepSeek Pro, Astra, Fable, Opus and Carbon receive frontier for difficult reasoning/agent positioning; Small 4 and the smallest variants are economy when relying on tools or multiple steps. Test tool-call reliability and completion before switching.

Provider model positioning and task tier differ. Provider flagship models can fall in the balanced tier depending on the task. Compare a representative sample for output format, domain facts, tool use, and failure rates before rolling out a switch. Routing is available only for low-risk tasks and assumes an identifiable easy lane limited to 25% of requests.

The [DeepSeek direct API](https://api-docs.deepseek.com/quick_start/pricing/) lists two distinct current models. The third DeepSeek-family entry is [Together’s Flash 1017](https://docs.together.ai/docs/serverless/models), a distinct hosted checkpoint with its own price and data boundary. The direct-only interpretation of the three-size requirement is unmet for DeepSeek. [Groq's production catalog](https://console.groq.com/docs/models) lists public text-token prices for GPT-OSS 120B and 20B. The mid-tier Qwen entry is preview-only and appears in the current-model picker for existing workloads. Automatic switch and routing recommendations exclude preview offers.
