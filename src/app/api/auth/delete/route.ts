import { NextRequest, NextResponse } from "next/server";
import { deleteUser } from "@/lib/users-store";

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Usuario y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    const result = await deleteUser(username, password);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Error al eliminar la cuenta" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
