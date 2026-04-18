import { NextRequest, NextResponse } from "next/server";
import { createUser, usernameExists } from "@/lib/users-store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: "El nombre de usuario y la contraseña son obligatorios" },
        { status: 400 }
      );
    }

    // Check if username exists
    if (await usernameExists(username)) {
      return NextResponse.json(
        {
          error:
            "Este nombre de usuario ya está en uso. Intenta con otro nombre.",
        },
        { status: 409 }
      );
    }

    const result = await createUser(username, password);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        message: "Usuario creado exitosamente",
        username: result.user!.username,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
