import { NextResponse } from "next/server";
import { getAllUsers, getUserByUsername } from "@/lib/users-store";

export async function GET() {
  try {
    const users = getAllUsers();
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
