// import { NextRequest, NextResponse } from "next/server";
// import { getDb } from "@/lib/mongodb";
// import { getCurrentUser } from "@/lib/session";
// import { ObjectId } from "mongodb";
// import { randomUUID } from "crypto";

// async function assertOwner(id: string, userId: string) {
//   const db = await getDb();
//   const project = await db.collection("projects").findOne({ _id: new ObjectId(id) });
//   if (!project) return { ok: false as const, status: 404, error: "Project not found" };
//   if (project.ownerId !== userId) return { ok: false as const, status: 403, error: "Forbidden" };
//   return { ok: true as const, db };
// }

// export async function POST(
//   req: NextRequest,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   const { id } = await params;
//   if (!ObjectId.isValid(id)) {
//     return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
//   }

//   const session = await getCurrentUser();
//   if (!session) {
//     return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
//   }

//   const check = await assertOwner(id, session.userId);
//   if (!check.ok) {
//     return NextResponse.json({ error: check.error }, { status: check.status });
//   }

//   const body = await req.json();
//   const name = (body.name || "").trim();
//   const value = (body.value || "").trim();
//   if (!name) {
//     return NextResponse.json({ error: "Row name is required" }, { status: 400 });
//   }

//   const row = { id: randomUUID(), name, value, createdAt: new Date().toISOString() };

//   await check.db
//     .collection("projects")
//     .updateOne({ _id: new ObjectId(id) }, { $push: { rows: row } } as any);

//   return NextResponse.json(row, { status: 201 });
// }

// export async function DELETE(
//   req: NextRequest,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   const { id } = await params;
//   if (!ObjectId.isValid(id)) {
//     return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
//   }

//   const session = await getCurrentUser();
//   if (!session) {
//     return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
//   }

//   const check = await assertOwner(id, session.userId);
//   if (!check.ok) {
//     return NextResponse.json({ error: check.error }, { status: check.status });
//   }

//   const { rowId } = await req.json();
//   await check.db
//     .collection("projects")
//     .updateOne({ _id: new ObjectId(id) }, { $pull: { rows: { id: rowId } } } as any);

//   return NextResponse.json({ ok: true });
// }

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { ObjectId } from "mongodb";
import { randomUUID } from "crypto";
import { EnvRow } from "@/lib/types";

interface RowInput {
  name?: string;
  value?: string;
}

interface RowsRequestBody {
  rows?: RowInput[];
  name?: string;
  value?: string;
}

interface ProjectDoc {
  _id: ObjectId;
  ownerId: string;
  rows: EnvRow[];
}

async function assertOwner(id: string, userId: string) {
  const db = await getDb();
  const collection = db.collection<ProjectDoc>("projects");
  const project = await collection.findOne({ _id: new ObjectId(id) });
  if (!project) return { ok: false as const, status: 404, error: "Project not found" };
  if (project.ownerId !== userId) return { ok: false as const, status: 403, error: "Forbidden" };
  return { ok: true as const, collection, project };
}

// Merges incoming { name, value } pairs into an existing rows array.
// A name that already exists gets its value updated in place (and moves
// its createdAt to now); a new name is appended. Returns the merged
// array plus counts of how many were updated vs newly added.
function mergeRows(existing: EnvRow[], incoming: RowInput[]) {
  const byName = new Map(existing.map((r) => [r.name, r]));
  let updated = 0;
  let added = 0;

  for (const r of incoming) {
    const name = (r.name || "").trim();
    if (!name) continue;
    const value = (r.value || "").trim();
    const current = byName.get(name);
    if (current) {
      byName.set(name, { ...current, value, createdAt: new Date().toISOString() });
      updated++;
    } else {
      byName.set(name, { id: randomUUID(), name, value, createdAt: new Date().toISOString() });
      added++;
    }
  }

  return { rows: Array.from(byName.values()), updated, added };
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
  }

  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const check = await assertOwner(id, session.userId);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  const body: RowsRequestBody = await req.json();
  const incoming: RowInput[] = Array.isArray(body.rows)
    ? body.rows
    : [{ name: body.name, value: body.value }];

  const name = (incoming[0]?.name || "").trim();
  if (incoming.length === 1 && !name) {
    return NextResponse.json({ error: "Row name is required" }, { status: 400 });
  }

  const { rows, updated, added } = mergeRows(check.project.rows || [], incoming);

  if (added === 0 && updated === 0) {
    return NextResponse.json({ error: "No valid rows to save" }, { status: 400 });
  }

  await check.collection.updateOne({ _id: new ObjectId(id) }, { $set: { rows } });

  return NextResponse.json({ rows, updated, added }, { status: 201 });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
  }

  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const check = await assertOwner(id, session.userId);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  const { rowId }: { rowId: string } = await req.json();
  await check.collection.updateOne(
    { _id: new ObjectId(id) },
    { $pull: { rows: { id: rowId } } }
  );

  return NextResponse.json({ ok: true });
}
