import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { ObjectId } from "mongodb";

interface UpdateProfileBody {
  name?: string;
  bio?: string;
}

// Returns the logged-in user's own full profile (name, bio, email, username)
export async function GET() {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const db = await getDb();
  const user = await db
    .collection("users")
    .findOne({ _id: new ObjectId(session.userId) });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    username: user.username,
    email: user.email,
    name: user.name || "",
    bio: user.bio || "",
  });
}

// Updates the logged-in user's own name/bio. Username and email are not
// editable here to keep profile URLs and login stable.
export async function PATCH(req: NextRequest) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body: UpdateProfileBody = await req.json();
  const update: Record<string, string> = {};
  if (typeof body.name === "string")
    update.name = body.name.trim().slice(0, 80);
  if (typeof body.bio === "string") update.bio = body.bio.trim().slice(0, 280);

  const db = await getDb();
  await db
    .collection("users")
    .updateOne({ _id: new ObjectId(session.userId) }, { $set: update });

  return NextResponse.json({ ok: true });
}
