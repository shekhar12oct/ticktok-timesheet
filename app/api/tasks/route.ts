import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import * as db from "@/lib/db";

const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });

export async function GET(request: NextRequest) {
  if (!await getServerSession(authOptions)) return unauthorized();
  const { searchParams } = new URL(request.url);
  const weekId = searchParams.get("weekId");
  const result = weekId ? db.tasks.filter((t) => t.weekId === weekId) : db.tasks;
  return Response.json(result);
}

export async function POST(request: NextRequest) {
  if (!await getServerSession(authOptions)) return unauthorized();
  const body = await request.json();
  const newTask = { id: db.createTaskId(), ...body };
  db.tasks.push(newTask);
  return Response.json(newTask, { status: 201 });
}