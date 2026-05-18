import { NextRequest } from "next/server";
import * as db from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const entry = db.entries.find((e) => e.id === id);
  if (!entry) return Response.json({ error: "Entry not found" }, { status: 404 });
  return Response.json(entry);
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const index = db.entries.findIndex((e) => e.id === id);
  if (index === -1) return Response.json({ error: "Entry not found" }, { status: 404 });
  db.entries[index] = { ...db.entries[index], ...body };
  return Response.json(db.entries[index]);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const index = db.entries.findIndex((e) => e.id === id);
  if (index === -1) return Response.json({ error: "Entry not found" }, { status: 404 });
  const deleted = db.entries.splice(index, 1);
  return Response.json({ success: true, deleted: deleted[0] });
}