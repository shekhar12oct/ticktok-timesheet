import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import * as db from "@/lib/db";

export async function GET(_request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(db.entries);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const maxId = db.entries.reduce((max, e) => Math.max(max, parseInt(e.id)), 0);
  const newEntry = { id: String(maxId + 1), ...body };
  db.entries.push(newEntry);
  return Response.json(newEntry, { status: 201 });
}