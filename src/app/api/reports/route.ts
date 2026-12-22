import { workload } from "@/lib/workload";
import { createReport } from "@/server/reports";
import { errorResponse, readJson } from "@/server/http";
import { ipKey, limit } from "@/server/quota";

export async function POST(request: Request) {
  try {
    const lines = await readJson(request, workload, 8192);
    await limit("report:" + ipKey(request), 30, 60, "Report limit reached. Try again in an hour.");
    const id = await createReport(lines);
    return Response.json({ id, path: "/r/" + id }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Couldn’t publish the report. Your estimate is still available.");
  }
}
