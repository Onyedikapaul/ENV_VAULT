import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { ObjectId } from "mongodb";

// Fetch a single project - allowed if public, OR if the requester owns it
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
  }

  const db = await getDb();
  const project = await db
    .collection("projects")
    .findOne({ _id: new ObjectId(id) });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const session = await getCurrentUser();
  const isOwner = session?.userId === project.ownerId;

  if (!project.isPublic && !isOwner) {
    return NextResponse.json(
      { error: "This project is private" },
      { status: 403 },
    );
  }

  return NextResponse.json({
    ...project,
    _id: project._id.toString(),
    isOwner,
  });
}

// Update project fields - owner only (name, description, isPublic)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
  }

  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const db = await getDb();
  const project = await db
    .collection("projects")
    .findOne({ _id: new ObjectId(id) });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  if (project.ownerId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (typeof body.isPublic === "boolean") update.isPublic = body.isPublic;
  if (typeof body.name === "string" && body.name.trim())
    update.name = body.name.trim();
  if (typeof body.description === "string")
    update.description = body.description.trim();
  if (typeof body.notes === "string") update.notes = body.notes;
  if (typeof body.projectDate === "string")
    update.projectDate = body.projectDate.trim();

  await db
    .collection("projects")
    .updateOne({ _id: new ObjectId(id) }, { $set: update });

  return NextResponse.json({ ok: true });
}

// Delete a project - owner only
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
  }

  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const db = await getDb();
  const project = await db
    .collection("projects")
    .findOne({ _id: new ObjectId(id) });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  if (project.ownerId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.collection("projects").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
