import { NextRequest, NextResponse } from "next/server";
import { getUsers, getUserByEmail, getUserByUsername, createUser } from "@/lib/store";
import { simpleHash, setSessionCookie, safeUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, email, password } = body;

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "El nombre de usuario, correo y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: "El nombre de usuario debe tener al menos 3 caracteres" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Formato de correo electrónico inválido" },
        { status: 400 }
      );
    }

    const existingEmail = getUserByEmail(email);
    if (existingEmail) {
      return NextResponse.json(
        { error: "El correo electrónico ya está registrado" },
        { status: 409 }
      );
    }

    const existingUsername = getUserByUsername(username);
    if (existingUsername) {
      return NextResponse.json(
        { error: "El nombre de usuario ya está en uso" },
        { status: 409 }
      );
    }

    const hashedPassword = simpleHash(password);
    const user = createUser({ username, email, password: hashedPassword });
    const safe = safeUser(user);

    setSessionCookie(user.id);

    return NextResponse.json(
      { message: "Registro exitoso", user: safe },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
