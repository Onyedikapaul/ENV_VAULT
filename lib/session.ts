import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession, SessionPayload } from "@/lib/auth";

export async function getCurrentUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}
