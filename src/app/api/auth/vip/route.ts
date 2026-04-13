import { NextRequest, NextResponse } from "next/server";
import { authenticateVip, getAllUsersWithPasswords } from "@/lib/users-store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password, username } = body;

    if (!password) {
      return NextResponse.json(
        { error: "La contraseña es obligatoria" },
        { status: 400 }
      );
    }

    if (!authenticateVip(password)) {
      return NextResponse.json(
        { error: "Contraseña incorrecta" },
        { status: 401 }
      );
    }

    // Set VIP status for the requesting user
    const { setUserVip } = await import("@/lib/users-store");
    if (username) {
      setUserVip(username, true);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const users = getAllUsersWithPasswords();
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
