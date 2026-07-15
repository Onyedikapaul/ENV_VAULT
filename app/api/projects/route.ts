import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";

// Returns the logged-in user's own projects (public + private)
export async function GET() {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const db = await getDb();
  const projects = await db
    .collection("projects")
    .find({ ownerId: session.userId })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json(
    projects.map((p) => ({ ...p, _id: p._id.toString() })),
  );
}

export async function POST(req: NextRequest) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const name = (body.name || "").trim();
  const description = (body.description || "").trim();
  const projectDate =
    typeof body.projectDate === "string" ? body.projectDate.trim() : "";

  if (!name) {
    return NextResponse.json(
      { error: "Project name is required" },
      { status: 400 },
    );
  }

  const db = await getDb();
  const doc = {
    ownerId: session.userId,
    name,
    description,
    projectDate,
    isPublic: false,
    rows: [],
    createdAt: new Date().toISOString(),
  };

  const result = await db.collection("projects").insertOne(doc);
  return NextResponse.json(
    { ...doc, _id: result.insertedId.toString() },
    { status: 201 },
  );
}
