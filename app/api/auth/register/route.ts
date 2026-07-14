import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hashPassword, signSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

const USERNAME_RE = /^[a-z0-9-]{3,30}$/;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const username = (body.username || "").trim().toLowerCase();
  const name = (body.name || "").trim();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }
  if (!USERNAME_RE.test(username)) {
    return NextResponse.json(
      { error: "Username must be 3-30 characters: lowercase letters, numbers, hyphens" },
      { status: 400 }
    );
  }

  const db = await getDb();
  const users = db.collection("users");

  const existing = await users.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    return NextResponse.json(
      { error: existing.email === email ? "Email already in use" : "Username already taken" },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);
  const doc = {
    email,
    username,
    name,
    bio: "",
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  const result = await users.insertOne(doc);
  const userId = result.insertedId.toString();

  const token = await signSession({ userId, email, username });

  const res = NextResponse.json(
    { _id: userId, email, username, name },
    { status: 201 }
  );
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
