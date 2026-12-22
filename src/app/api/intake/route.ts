import { intakeInput, intakeOutput } from "@/lib/workload";
import { intakeJsonSchema, intakePrompt } from "@/lib/prompt";
import { errorResponse, readJson, RequestError } from "@/server/http";
import { consume, ipKey, limit } from "@/server/quota";

export const maxDuration = 20;

export async function POST(request: Request) {
  try {
    const { description } = await readJson(request, intakeInput, 8192);
    if (!process.env.OPENAI_API_KEY) throw new RequestError(503, "AI intake is offline. Add the details manually below.");
    await limit("intake:" + ipKey(request), 8, 60, "Your intake limit has been reached. The manual form is ready below.");
    // Charge a conservative $0.02 before each request; reservations are never refunded.
    if (!await consume("intake:daily-spend", 400, 24 * 60, 2)) {
      throw new RequestError(429, "Today’s AI budget has been reached. The manual form is ready below.");
    }
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        model: "gpt-6-luna",
        instructions: intakePrompt,
        input: description,
        store: false,
        truncation: "disabled",
        max_output_tokens: 2300,
        reasoning: { effort: "low" },
        text: { format: { type: "json_schema", name: "workload_intake", strict: true, schema: intakeJsonSchema } },
      }),
    });
    if (!response.ok) throw new Error("Intake provider unavailable");
    const payload = await response.json() as {
      status?: string; output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }>;
    };
    const output = payload.output?.filter((item) => item.type === "message")
      .flatMap((item) => item.content ?? []).filter((part) => part.type === "output_text")
      .map((part) => part.text).join("");
    if (payload.status !== "completed" || !output) throw new Error("Incomplete intake");
    const result = intakeOutput.safeParse(JSON.parse(output));
    if (!result.success) throw new Error("Structured output validation failed");
    return Response.json(result.data);
  } catch (error) {
    return errorResponse(error, "AI intake couldn’t read that description. Your manual form is ready below.");
  }
}
