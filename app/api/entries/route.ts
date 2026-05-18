import { NextRequest } from "next/server";
import * as db from "@/lib/db";

export async function GET(_request: NextRequest) {
  return Response.json(db.entries);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const maxId = db.entries.reduce((max, e) => Math.max(max, parseInt(e.id)), 0);
  const newEntry = { id: String(maxId + 1), ...body };
  db.entries.push(newEntry);
  return Response.json(newEntry, { status: 201 });
}