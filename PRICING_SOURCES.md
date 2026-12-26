# Pricing sources

USD per million tokens at standard text list rates. Checked 2026-12-26. Cache-write cells show the total price on a cached prefix miss for the modeled TTL. Rates and eligibility live in [the catalog](src/lib/catalog.ts).

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- GPT-6.3 Astra above 272,000 input tokens: input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $20 / read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- GPT-6.2 Sol above 272,000 input tokens: input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- GPT-6 Luna above 272,000 input tokens: input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- Claude Haiku 5.5 above 100,000 input tokens: input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Prompt caching: write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-26
  - Batch: 50%, stacks.

## Google

- Gemini Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-26
  - Prompt caching: write $4 / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- Gemini Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-26
  - Prompt caching: write $3 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.
- Gemini Hydrogen: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-26
  - Prompt caching: write $1.5 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-26
  - Batch: 50%, stacks.

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Batch: 50%, separate.
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Prompt caching: not modeled (no published applicable cache price) — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Batch: 50%, separate.
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Prompt caching: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Batch: 50%, separate.
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Batch: 50%, separate.
- Ministral 3 3B: input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Prompt caching: not modeled (no published applicable cache price) — https://docs.mistral.ai/inference/pricing — checked 2026-12-26
  - Batch: 50%, separate.

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-26
  - Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-26
  - Batch: Not modeled.
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-26
  - Prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-26
  - Batch: Not modeled.
- DeepSeek Flash 1017 (Together): input $0.3 / output $1.2 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-26
  - Prompt caching: write $0.3 / read $0.006 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-26
  - Batch: Not modeled.

## Groq

- Qwen 3.8 27B: input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Prompt caching: write — / read — per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Batch: Not modeled.
- GPT-OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Batch: 50%, separate.
- GPT-OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Batch: 50%, separate.

## Provider mechanics

Cache hit share (up to 80%) is an illustrative assumption, not a provider promise. The current bill is an unoptimized list-rate baseline; it may overstate savings when an invoice already includes discounts.

- OpenAI uses the 1,024-token minimum and the default 30-minute cache write charge. Batch rates include proportional cache adjustments. [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) · [Batch pricing](https://developers.openai.com/api/docs/pricing)
- Anthropic uses five-minute writes and the documented model-specific cache floors. Batch and cache multipliers stack. [Cache minimums](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) · [Batch pricing](https://platform.claude.com/docs/en/about-claude/pricing#batch-processing-pricing)
- Gemini 4 uses implicit caching, a 4,096-token floor and the current zero-surcharge write rate. Prices are the snapshot before the announced January 12, 2027 write surcharge. [Caching](https://aistudio.google.com/docs/caching) · [Pricing](https://aistudio.google.com/docs/pricing)
- Mistral uses global inference rates. This calculator assumes a 1,024-token minimum and conservatively treats batch and cache as alternatives for eligible traffic until combined rates are confirmed for these models. The official rate table provides no cache price for Mistral Small 4 and Ministral 3B, so no cache reduction is applied to them. Preview offers are identified in the catalog and excluded from automatic recommendations. [Caching](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) · [Batch discount](https://mistral.ai/cloud/inference/)
- DeepSeek direct offers use peak prices. The model uses an assumed 1,024-token eligible-prefix floor on direct and Together-hosted routes; it is a conservative modeling threshold rather than a documented provider minimum. Off-peak pricing is outside the model. [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) · [DeepSeek context caching](https://api-docs.deepseek.com/guides/kv_cache/) · [Together endpoint prices](https://docs.together.ai/docs/serverless/models)
- Groq GPT-OSS cache hits are 50% off input with a conservative 1,024-token floor. The batch rate is 50% with no additional cache discount. Qwen preview uses standard pricing for existing workloads only and is excluded from recommendations. [Groq caching](https://console.groq.com/docs/prompt-caching) · [Groq batch](https://console.groq.com/docs/batch)
- The assumed 20% Meterline commitment discount is specified by the assignment and applies to the residual after modeled levers. It is a hypothetical discount, independent of official provider rates.
