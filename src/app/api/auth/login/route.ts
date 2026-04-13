import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/store";
import { verifyPassword, setSessionCookie, safeUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "El correo y la contraseña son obligatorios" },
        { status: 400 }
      );
    }

    const user = getUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: "Correo o contraseña inválidos" },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, user.password)) {
      return NextResponse.json(
        { error: "Correo o contraseña inválidos" },
        { status: 401 }
      );
    }

    setSessionCookie(user.id);
    const safe = safeUser(user);

    return NextResponse.json({
      message: "Inicio de sesión exitoso",
      user: safe,
    });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
