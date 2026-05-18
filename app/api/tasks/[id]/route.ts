import { NextRequest } from "next/server";
import * as db from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) return Response.json({ error: "Task not found" }, { status: 404 });
  db.tasks[index] = { ...db.tasks[index], ...body };
  return Response.json(db.tasks[index]);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) return Response.json({ error: "Task not found" }, { status: 404 });
  const deleted = db.tasks.splice(index, 1);
  return Response.json({ success: true, deleted: deleted[0] });
}