import type { ZodType } from "zod";

export class RequestError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function readJson<T>(request: Request, schema: ZodType<T>, limit: number): Promise<T> {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new RequestError(415, "Send an application/json body.");
  }
  const stream = request.body?.getReader();
  let size = 0;
  let raw = "";
  const decoder = new TextDecoder();
  if (stream) {
    for (;;) {
      const { value, done } = await stream.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await stream.cancel();
        throw new RequestError(413, "The request is too long.");
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  }
  let data: unknown;
  try { data = JSON.parse(raw); } catch { throw new RequestError(400, "Send valid JSON."); }
  const result = schema.safeParse(data);
  if (!result.success) throw new RequestError(422, "Check the required fields and their limits.");
  return result.data;
}

export function errorResponse(error: unknown, fallback: string) {
  if (error instanceof RequestError) return Response.json({ error: error.message }, { status: error.status });
  // Report only bounded diagnostic codes; never log descriptions, contacts,
  // credentials, provider responses, or raw database error messages.
  const code = error && typeof error === "object" && "code" in error && typeof error.code === "string"
    && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : "UNCLASSIFIED";
  console.warn("Meterline upstream failure", code);
  return Response.json({ error: fallback }, { status: 503 });
}

export function publicOrigin(request?: Request) {
  const origin = process.env.PUBLIC_ORIGIN || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : undefined);
  return origin ? new URL(origin).origin : request ? new URL(request.url).origin : "http://localhost:3000";
}
