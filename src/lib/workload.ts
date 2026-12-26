import { z } from "zod";
import { models, modelById, supportsTokens } from "./catalog";

export const tasks = {
  chat: "Chat",
  extraction: "Classification / extraction",
  summary: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agents: "Agentic / multi-step",
} as const;

export const qualities = {
  frontier: "Frontier",
  balanced: "Balanced",
  economy: "Economy",
} as const;

export const task = z.enum(tasksKeys());
function tasksKeys() { return ["chat", "extraction", "summary", "code", "rag", "agents"] as const; }
export const quality = z.enum(["frontier", "balanced", "economy"]);
export const maxLines = 8;
export const descriptionLimit = 1600;
const requests = z.number().int().min(1).max(1_000_000_000);
const input = z.number().int().min(1).max(1_048_576);
const output = z.number().int().min(0).max(262_144);
const percent = z.number().int().min(0).max(100);
const model = z.enum(models.map((item) => item.id));

export const workloadLine = z.strictObject({
  model, requests, input, output, task, quality, prefix: percent, batch: percent,
}).refine((line) => supportsTokens(modelById(line.model), line.input, line.output), {
  message: "Input and output tokens exceed the selected model’s context or output limit.",
  path: ["input"],
});
export const workload = z.array(workloadLine).min(1).max(maxLines);
export type Line = z.infer<typeof workloadLine>;

export const fields = ["model", "requests", "input", "output", "task", "quality", "prefix", "batch"] as const;
export type Field = typeof fields[number];

export const intakeOutput = z.strictObject({
  lines: z.array(z.strictObject({
    model: model.nullable(), requests: requests.nullable(), input: input.nullable(),
    output: output.nullable(), task: task.nullable(), quality: quality.nullable(),
    prefix: percent.nullable(), batch: percent.nullable(), inferred: z.array(z.enum(fields)).max(fields.length),
  })).min(1).max(maxLines),
});
export type Intake = z.infer<typeof intakeOutput>;

export const intakeInput = z.strictObject({description: z.string().trim().min(12).max(descriptionLimit)});
export const leadInput = z.strictObject({
  reportId: z.uuidv4(),
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  company: z.string().trim().max(100),
  role: z.string().trim().max(80),
  spendBand: z.enum(["", "under-500", "500-2k", "2k-10k", "over-10k"]),
  intent: z.enum(["report", "alerts", "call"]),
});

export const sample: Line[] = [
  { model: "gpt-6.3-astra", requests: 40_000, input: 5800, output: 450, task: "chat", quality: "balanced", prefix: 70, batch: 0 },
  { model: "gpt-6.3-astra", requests: 200_000, input: 1000, output: 60, task: "extraction", quality: "economy", prefix: 0, batch: 100 },
];

export const sampleDescription = "Our support chatbot runs on GPT-6.3 Astra, 40k chats per month, around 5,800 input tokens and 450 output tokens. A shared system prompt accounts for 70% of the input and chats are live. Good enough is fine. A nightly job on the same model tags 200k tickets per month with 1,000 input and 60 output tokens each. All tags can wait until tomorrow and we want the cheapest model that works.";

export function usesSample(lines: Line[]) {
  return lines.length > 0 && lines.length <= sample.length &&
    lines.every((line, i) => fields.every(field => line[field] === sample[i][field]));
}
