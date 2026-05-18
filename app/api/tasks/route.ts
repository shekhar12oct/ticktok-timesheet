import { NextRequest } from "next/server";
import * as db from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const weekId = searchParams.get("weekId");
  const result = weekId ? db.tasks.filter((t) => t.weekId === weekId) : db.tasks;
  return Response.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newTask = { id: `t${db.nextTaskId}`, ...body };
  db.nextTaskId++;
  db.tasks.push(newTask);
  return Response.json(newTask, { status: 201 });
}