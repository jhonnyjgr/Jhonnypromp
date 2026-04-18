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
      await setUserVip(username, true);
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
    const users = await getAllUsersWithPasswords();
    // Calculate remaining days for each VIP user
    const usersWithDays = users.map((u) => {
      let vipRemainingDays = 0;
      if (u.isVip && u.vipExpiryDate) {
        const now = new Date();
        const expiry = new Date(u.vipExpiryDate);
        if (now < expiry) {
          vipRemainingDays = Math.ceil((expiry.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
        }
      }
      return { ...u, vipRemainingDays };
    });
    return NextResponse.json({ users: usersWithDays });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
