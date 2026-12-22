# Pricing sources

USD per million tokens at standard text list rates. Checked 2026-12-22. Cache-write cells show the total price on a cached prefix miss for the modeled TTL. Rates and eligibility live in [the catalog](src/lib/catalog.ts).

## OpenAI

| Model | Input | Output | Cache read | Cache write / miss | Batch | Official source | Checked |
|---|---:|---:|---:|---:|---|---|---|
| GPT-6.3 Astra | $8 | $40 | $0.4 | $10 | 50%, stacks | [Pricing](https://developers.openai.com/api/docs/pricing) | 2026-12-22 |
| GPT-6.3 Astra above 272,000 input tokens | $16 | $60 | $0.8 | $20 | 50%, stacks | [Pricing](https://developers.openai.com/api/docs/pricing) | 2026-12-22 |
| GPT-6.2 Sol | $2 | $10 | $0.1 | $2.5 | 50%, stacks | [Pricing](https://developers.openai.com/api/docs/pricing) | 2026-12-22 |
| GPT-6.2 Sol above 272,000 input tokens | $4 | $15 | $0.2 | $5 | 50%, stacks | [Pricing](https://developers.openai.com/api/docs/pricing) | 2026-12-22 |
| GPT-6 Luna | $0.1 | $0.5 | $0.01 | $0.125 | 50%, stacks | [Pricing](https://developers.openai.com/api/docs/pricing) | 2026-12-22 |
| GPT-6 Luna above 272,000 input tokens | $0.2 | $0.75 | $0.02 | $0.25 | 50%, stacks | [Pricing](https://developers.openai.com/api/docs/pricing) | 2026-12-22 |

## Anthropic

| Model | Input | Output | Cache read | Cache write / miss | Batch | Official source | Checked |
|---|---:|---:|---:|---:|---|---|---|
| Claude Fable 5.2 | $8 | $40 | $0.2 | $10 | 50%, stacks | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-22 |
| Claude Opus 5.6 | $4 | $20 | $0.2 | $5 | 50%, stacks | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-22 |
| Claude Sonnet 5.6 | $2 | $10 | $0.1 | $2.5 | 50%, stacks | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-22 |
| Claude Haiku 5.5 | $0.1 | $0.5 | $0.01 | $0.125 | 50%, stacks | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-22 |
| Claude Haiku 5.5 above 100,000 input tokens | $0.5 | $2.5 | $0.05 | $0.625 | 50%, stacks | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-22 |

## Google

| Model | Input | Output | Cache read | Cache write / miss | Batch | Official source | Checked |
|---|---:|---:|---:|---:|---|---|---|
| Gemini Carbon | $4 | $20 | $0.2 | $4 | 50%, stacks | [Pricing](https://aistudio.google.com/docs/pricing) | 2026-12-22 |
| Gemini Neon | $3 | $15 | $0.15 | $3 | 50%, stacks | [Pricing](https://aistudio.google.com/docs/pricing) | 2026-12-22 |
| Gemini Hydrogen | $1.5 | $7.5 | $0.075 | $1.5 | 50%, stacks | [Pricing](https://aistudio.google.com/docs/pricing) | 2026-12-22 |

## Mistral

| Model | Input | Output | Cache read | Cache write / miss | Batch | Official source | Checked |
|---|---:|---:|---:|---:|---|---|---|
| Mistral Large 4 | $0.7 | $2.1 | $0.07 | $0.7 | 50%, separate | [Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-22 |
| Mistral Small 4 | $0.15 | $0.6 | $0.015 | $0.15 | 50%, separate | [Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-22 |
| Mistral 5 Flash | $0.21 | $0.6 | $0.025 | $0.21 | 50%, separate | [Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-22 |
| Mistral 5 Nano | $0.105 | $0.3 | $0.0125 | $0.105 | 50%, separate | [Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-22 |
| Ministral 3 3B | $0.1 | $0.1 | $0.01 | $0.1 | 50%, separate | [Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-22 |

## DeepSeek

| Model | Input | Output | Cache read | Cache write / miss | Batch | Official source | Checked |
|---|---:|---:|---:|---:|---|---|---|
| DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 | $1.32 | Not modeled | [Pricing](https://api-docs.deepseek.com/quick_start/pricing/) | 2026-12-22 |
| DeepSeek V4.1 Flash | $0.3 | $1.2 | $0.006 | $0.3 | Not modeled | [Pricing](https://api-docs.deepseek.com/quick_start/pricing/) | 2026-12-22 |
| DeepSeek Flash 1017 (Together) | $0.3 | $1.2 | $0.006 | $0.3 | Not modeled | [Pricing](https://docs.together.ai/docs/serverless/models) | 2026-12-22 |

## Groq

| Model | Input | Output | Cache read | Cache write / miss | Batch | Official source | Checked |
|---|---:|---:|---:|---:|---|---|---|
| Qwen 3.8 27B | $0.8 | $4 | — | — | Not modeled | [Pricing](https://console.groq.com/docs/models) | 2026-12-22 |
| GPT-OSS 120B | $0.33 | $0.71 | $0.165 | $0.33 | 50%, separate | [Pricing](https://console.groq.com/docs/models) | 2026-12-22 |
| GPT-OSS 20B | $0.17 | $0.36 | $0.085 | $0.17 | 50%, separate | [Pricing](https://console.groq.com/docs/models) | 2026-12-22 |

## Provider mechanics

- OpenAI uses the 1,024-token minimum and the default 30-minute cache write charge. Batch rates include proportional cache adjustments. [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) · [Batch pricing](https://developers.openai.com/api/docs/pricing)
- Anthropic uses five-minute writes and the documented model-specific cache floors. Batch and cache multipliers stack. [Cache minimums](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) · [Batch pricing](https://platform.claude.com/docs/en/about-claude/pricing#batch-processing-pricing)
- Gemini 4 uses implicit caching, a 4,096-token floor and the current zero-surcharge write rate. Prices are the snapshot before the announced January 12, 2027 write surcharge. [Caching](https://aistudio.google.com/docs/caching) · [Pricing](https://aistudio.google.com/docs/pricing)
- Mistral uses global inference rates. This calculator assumes a 1,024-token minimum and conservatively treats batch and cache as alternatives for eligible traffic until combined rates are confirmed for these models. Preview status is called out in comparisons. [Caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) · [Batch discount](https://mistral.ai/cloud/inference/)
- DeepSeek direct offers use peak prices. The model assumes prefix reuse starts at 64 tokens on direct routes and uses a conservative 1,024-token floor on the Together-hosted checkpoint. Off-peak pricing is outside the model. [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) · [DeepSeek context caching](https://api-docs.deepseek.com/guides/kv_cache/) · [Together endpoint prices](https://docs.together.ai/docs/serverless/models)
- Groq GPT-OSS cache hits are 50% off input with a conservative 1,024-token floor. The batch rate is 50% with no additional cache discount. Qwen preview uses standard pricing in the estimator. [Groq caching](https://console.groq.com/docs/prompt-caching) · [Groq batch](https://console.groq.com/docs/batch)
- The assumed 20% Meterline commitment discount is specified by the assignment and applies to the residual after modeled levers. It is a hypothetical discount, independent of official provider rates.
