import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const db = await getDb();

  const user = await db.collection("users").findOne({ username: username.toLowerCase() });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const projects = await db
    .collection("projects")
    .find({ ownerId: user._id.toString(), isPublic: true })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({
    user: {
      username: user.username,
      name: user.name,
      bio: user.bio,
    },
    projects: projects.map((p) => ({ ...p, _id: p._id.toString() })),
  });
}
