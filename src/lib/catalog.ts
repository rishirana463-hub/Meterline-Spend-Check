import type { Line } from "./workload";

export const priceDate = "2026-12-26";
export const providers = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"] as const;
type Tier = 1 | 2 | 3;
type Cache = { minimum: number; read: number; write: number };
type Rates = { input: number; output: number; cache?: Cache };
export type Model = {
  id: string;
  name: string;
  provider: typeof providers[number];
  size: "flagship" | "mid" | "small";
  rates: Rates;
  long?: { above: number; rates: Rates };
  context: number;
  maxInput?: number;
  preview?: boolean;
  maxOutput: number;
  batch?: "stack" | "separate";
  tiers: Record<Line["task"], Tier>;
  pricing: string;
  evidence: string;
  tradeoff: string;
};

const pricing = {
  OpenAI: "https://developers.openai.com/api/docs/pricing",
  Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  Google: "https://aistudio.google.com/docs/pricing",
  Mistral: "https://docs.mistral.ai/inference/pricing",
  DeepSeek: "https://api-docs.deepseek.com/quick_start/pricing/",
  Groq: "https://console.groq.com/docs/models",
};

function rates(input: number, output: number, read?: number, minimum = 1024, write = input): Rates {
  return { input, output, cache: read === undefined ? undefined : { read, minimum, write } };
}

function tiers(chat: Tier, extraction: Tier, summary: Tier, code: Tier, rag: Tier, agents: Tier): Model["tiers"] {
  return { chat, extraction, summary, code, rag, agents };
}

type Offer = Omit<Model, "pricing"> & { pricing?: string };
function define(offer: Offer): Model {
  return { pricing: pricing[offer.provider], ...offer };
}

export const models: Model[] = [
  define({ id:"gpt-6.3-astra", name:"GPT-6.3 Astra", provider:"OpenAI", size:"flagship",
    rates:rates(8,40,.40,1024,10), long:{above:272000,rates:rates(16,60,.80,1024,20)},
    context:1050000, maxInput:922000, maxOutput:128000, batch:"stack", tiers:tiers(3,3,3,3,3,3),
    evidence:"https://developers.openai.com/api/docs/models/gpt-6.3-astra", tradeoff:"Strong for difficult coding and reasoning. High output cost." }),
  define({ id:"gpt-6.2-sol", name:"GPT-6.2 Sol", provider:"OpenAI", size:"mid",
    rates:rates(2,10,.10,1024,2.5), long:{above:272000,rates:rates(4,15,.20,1024,5)},
    context:1050000, maxInput:922000, maxOutput:128000, batch:"stack", tiers:tiers(2,2,2,3,2,2),
    evidence:"https://developers.openai.com/api/docs/models/gpt-6.2-sol", tradeoff:"General-purpose model with strong coding. Test long-horizon agents." }),
  define({ id:"gpt-6-luna", name:"GPT-6 Luna", provider:"OpenAI", size:"small",
    rates:rates(.10,.50,.01,1024,.125), long:{above:272000,rates:rates(.20,.75,.02,1024,.25)},
    context:1050000, maxOutput:128000, batch:"stack", tiers:tiers(1,2,1,1,1,1),
    evidence:"https://developers.openai.com/api/docs/models/gpt-6-luna", tradeoff:"Low token cost for focused jobs. Evaluate ambiguous inputs." }),
  define({ id:"claude-fable-5.2", name:"Claude Fable 5.2", provider:"Anthropic", size:"flagship",
    rates:rates(8,40,.20,512,10), context:1000000, maxOutput:128000, batch:"stack", tiers:tiers(3,3,3,3,3,3),
    evidence:"https://platform.claude.com/docs/en/about-claude/models/overview", tradeoff:"Designed for demanding reasoning. Higher cost for routine work." }),
  define({ id:"claude-opus-5.6", name:"Claude Opus 5.6", provider:"Anthropic", size:"flagship",
    rates:rates(4,20,.20,512,5), context:1000000, maxOutput:128000, batch:"stack", tiers:tiers(3,3,3,3,3,3),
    evidence:"https://platform.claude.com/docs/en/about-claude/models/overview", tradeoff:"Suited to long-running agentic coding. Expensive for short tasks." }),
  define({ id:"claude-sonnet-5.6", name:"Claude Sonnet 5.6", provider:"Anthropic", size:"mid",
    rates:rates(2,10,.10,512,2.50), context:1000000, maxOutput:64000, batch:"stack", tiers:tiers(2,2,2,2,2,2),
    evidence:"https://platform.claude.com/docs/en/about-claude/models/overview", tradeoff:"Balance of speed and reasoning. Validate edge cases before switching." }),
  define({ id:"claude-haiku-5.5", name:"Claude Haiku 5.5", provider:"Anthropic", size:"small",
    rates:rates(.1,.5,.01,512,.125), long:{above:100000,rates:rates(.5,2.5,.05,512,.625)},
    context:1000000, maxOutput:64000, batch:"stack", tiers:tiers(1,2,1,1,1,1),
    evidence:"https://platform.claude.com/docs/en/about-claude/models/overview", tradeoff:"Good fit for classification and extraction. Long prompts cost more." }),
  define({ id:"gemini-4-carbon", name:"Gemini Carbon", provider:"Google", size:"flagship",
    rates:rates(4,20,.20,4096), context:1048576, maxOutput:1048576, batch:"stack", tiers:tiers(3,3,3,3,3,3),
    evidence:"https://aistudio.google.com/docs/models/gemini-4-carbon", tradeoff:"Top Gemini reasoning tier. Higher output cost." }),
  define({ id:"gemini-4-neon", name:"Gemini Neon", provider:"Google", size:"mid",
    rates:rates(3,15,.15,4096), context:1048576, maxOutput:1048576, batch:"stack", tiers:tiers(2,2,2,3,2,2),
    evidence:"https://aistudio.google.com/docs/models/gemini-4-neon", tradeoff:"Strong coding and long context. Test quality on your specific data." }),
  define({ id:"gemini-4-hydrogen", name:"Gemini Hydrogen", provider:"Google", size:"small",
    rates:rates(1.5,7.5,.075,4096), context:1048576, maxOutput:1048576, batch:"stack", tiers:tiers(2,2,2,2,2,2),
    evidence:"https://aistudio.google.com/docs/models/gemini-4-hydrogen", tradeoff:"Lightest Gemini 4 option. Compare with smaller models for repetitive jobs." }),
  define({ id:"mistral-large-4", name:"Mistral Large 4", provider:"Mistral", size:"flagship",
    rates:rates(.7,2.1,.07,1024), context:262144, maxOutput:65536, batch:"separate", tiers:tiers(2,2,2,2,2,2),
    evidence:"https://mistral.ai/news/mistral-large-4/", tradeoff:"Mistral’s flagship generalist. Benchmark regulated or ambiguous tasks." }),
  define({ id:"mistral-small-4", name:"Mistral Small 4", provider:"Mistral", size:"mid",
    rates:rates(.15,.6), context:262144, maxOutput:32768, batch:"separate", tiers:tiers(2,2,2,2,2,1),
    evidence:"https://mistral.ai/news/mistral-small-4/", tradeoff:"Economical generalist. More validation needed for multi-step agents." }),
  define({ id:"mistral-5-flash", preview:true, name:"Mistral 5 Flash", provider:"Mistral", size:"mid",
    rates:rates(.21,.60,.025), context:1000000, maxOutput:256000, batch:"separate", tiers:tiers(2,2,2,2,2,2),
    evidence:"https://mistral.ai/news/mistral-5/", tradeoff:"Long-context coding and agents in public preview. Confirm production availability." }),
  define({ id:"mistral-5-nano", preview:true, name:"Mistral 5 Nano", provider:"Mistral", size:"small",
    rates:rates(.105,.30,.0125), context:1000000, maxOutput:256000, batch:"separate", tiers:tiers(1,2,1,1,1,1),
    evidence:"https://mistral.ai/news/mistral-5/", tradeoff:"Fast, compact model in public preview. Validate complex and ambiguous work." }),
  define({ id:"ministral-3b-2512", name:"Ministral 3 3B", provider:"Mistral", size:"small",
    rates:rates(.1,.1), context:262144, maxOutput:16384, batch:"separate", tiers:tiers(1,1,1,1,1,1),
    evidence:"https://docs.mistral.ai/models/ministral-3-3b-25-12", tradeoff:"Compact edge model for constrained tasks. Test difficult cases and multilingual data." }),
  define({ id:"deepseek-v4-pro", name:"DeepSeek V4 Pro", provider:"DeepSeek", size:"flagship",
    rates:rates(1.32,3.96,.044,1024), context:1000000, maxOutput:384000, tiers:tiers(2,2,2,3,2,3),
    evidence:"https://api-docs.deepseek.com/news/news260424/", tradeoff:"Strong coding and agentic tasks. The estimate uses peak rates." }),
  define({ id:"deepseek-flash", name:"DeepSeek V4.1 Flash", provider:"DeepSeek", size:"small",
    rates:rates(.3,1.2,.006,1024), context:1000000, maxOutput:384000, tiers:tiers(2,2,2,2,2,2),
    evidence:"https://api-docs.deepseek.com/quick_start/pricing/", tradeoff:"Economical long context. The estimate uses peak rates." }),
  define({ id:"deepseek-ai/DeepSeek-V4.1-Flash-1017", name:"DeepSeek Flash 1017 (Together)", provider:"DeepSeek", size:"mid",
    rates:rates(.3,1.2,.006,1024), context:1000000, maxOutput:131072, tiers:tiers(2,2,2,2,2,2),
    pricing:"https://docs.together.ai/docs/serverless/models",
    evidence:"https://docs.together.ai/docs/serverless/models", tradeoff:"Distinct October checkpoint, served by Together. Confirm data residency and latency." }),
  define({ id:"qwen/qwen3.8-27b", name:"Qwen 3.8 27B", provider:"Groq", size:"mid", preview:true,
    rates:rates(.80,4), context:131072, maxOutput:16384, tiers:tiers(2,2,2,2,2,2),
    evidence:"https://console.groq.com/docs/model/qwen/qwen3.8-27b", tradeoff:"Open-weight coder in Groq preview. Confirm production availability." }),
  define({ id:"openai/gpt-oss-120b", name:"GPT-OSS 120B", provider:"Groq", size:"flagship",
    rates:rates(.33,.71,.165,1024), context:131072, maxOutput:65536, batch:"separate", tiers:tiers(2,2,2,2,2,2),
    evidence:"https://console.groq.com/docs/model/openai/gpt-oss-120b", tradeoff:"Open-weight reasoning with fast inference. Test specialised tasks." }),
  define({ id:"openai/gpt-oss-20b", name:"GPT-OSS 20B", provider:"Groq", size:"small",
    rates:rates(.17,.36,.085,1024), context:131072, maxOutput:65536, batch:"separate", tiers:tiers(1,2,1,1,1,1),
    evidence:"https://console.groq.com/docs/model/openai/gpt-oss-20b", tradeoff:"Fast, small open-weight model. Validate reasoning on outliers." }),
];

const byId = new Map(models.map((item) => [item.id, item] as const));
export function modelById(id: string): Model {
  const model = byId.get(id);
  if (!model) throw new Error("Unknown model");
  return model;
}
export function supportsTokens(model: Model, input: number, output: number) {
  return input + output <= model.context && output <= model.maxOutput && input <= (model.maxInput ?? model.context);
}
export function ratesFor(model: Model, input: number) {
  return model.long && input > model.long.above ? model.long.rates : model.rates;
}
