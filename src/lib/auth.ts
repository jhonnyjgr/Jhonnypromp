import { cookies } from "next/headers";
import { getUserByEmail, getUserById } from "./store";
import type { User } from "@/types";

// Simple hash function for passwords (NOT production-grade, but sufficient for demo)
export function simpleHash(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32-bit integer
  }
  return `hashed_${Math.abs(hash).toString(36)}_${password.length}`;
}

export function verifyPassword(password: string, hashedPassword: string): boolean {
  return simpleHash(password) === hashedPassword;
}

export const SESSION_COOKIE_NAME = "jp365_session";

export function setSessionCookie(userId: string): void {
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, userId, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

export function clearSessionCookie(): void {
  const cookieStore = cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function getCurrentUser(): User | null {
  const cookieStore = cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionToken) return null;
  const user = getUserById(sessionToken);
  if (!user) return null;
  // Return user without password
  const { password: _, ...safeUser } = user;
  return safeUser as Omit<User, "password"> as User;
}

export function safeUser(user: User): Omit<User, "password"> {
  const { password: _, ...safe } = user;
  return safe;
}
