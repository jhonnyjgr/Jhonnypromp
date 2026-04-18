import { NextRequest, NextResponse } from "next/server";
import {
  updateUsername,
  updatePassword,
  updateProfilePhoto,
} from "@/lib/users-store";

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, type } = body;

    if (!username) {
      return NextResponse.json(
        { error: "El nombre de usuario es obligatorio" },
        { status: 400 }
      );
    }

    if (type === "username") {
      const { newUsername } = body;
      if (!newUsername) {
        return NextResponse.json(
          { error: "El nuevo nombre de usuario es obligatorio" },
          { status: 400 }
        );
      }
      const result = await updateUsername(username, newUsername);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({
        message: "Nombre de usuario actualizado",
        newUsername: result.newUsername,
      });
    }

    if (type === "password") {
      const { currentPassword, newPassword } = body;
      if (!currentPassword || !newPassword) {
        return NextResponse.json(
          { error: "La contraseña actual y la nueva son obligatorias" },
          { status: 400 }
        );
      }
      const result = await updatePassword(username, currentPassword, newPassword);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ message: "Contraseña actualizada" });
    }

    if (type === "photo") {
      const { photoUrl } = body;
      const result = await updateProfilePhoto(username, photoUrl ?? "");
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({
        message: "Foto de perfil actualizada",
        photoUrl: result.photoUrl,
      });
    }

    return NextResponse.json({ error: "Tipo de actualización no válido" }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
