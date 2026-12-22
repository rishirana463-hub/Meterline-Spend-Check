import { randomUUID } from "node:crypto";
import { cache } from "react";
import { z } from "zod";
import { calculate, type Report } from "@/lib/engine";
import { sample, type Line } from "@/lib/workload";
import { priceDate } from "@/lib/catalog";
import { db } from "./db";

export type Snapshot = { priceDate: string; report: Report };
export async function createReport(lines: Line[]) {
  const id = randomUUID();
  const snapshot: Snapshot = { priceDate, report: calculate(lines) };
  const connection = await db();
  await connection.query("INSERT INTO reports (id, snapshot) VALUES ($1, $2::jsonb)", [id, JSON.stringify(snapshot)]);
  return id;
}

export const getReport = cache(async (id: string): Promise<Snapshot | null> => {
  if (id === "example") return { priceDate, report: calculate(sample) };
  if (!z.uuidv4().safeParse(id).success) return null;
  const connection = await db();
  const { rows } = await connection.query<{ snapshot: Snapshot }>("SELECT snapshot FROM reports WHERE id = $1", [id]);
  return rows[0]?.snapshot ?? null;
});
