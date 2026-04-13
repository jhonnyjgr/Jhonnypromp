import { NextRequest, NextResponse } from "next/server";
import { adminDeleteUser, adminSetPhoto, adminSetPassword, setUserVip, setUserEditPermissions } from "@/lib/users-store";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const result = adminDeleteUser(username);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Error al eliminar el usuario" },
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const body = await request.json();
    const { action, photoUrl, newPassword, isVip, canEditCommunity, canEditVipZone } = body;

    if (action === "setPhoto") {
      const result = adminSetPhoto(username, photoUrl ?? "");
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "setPassword") {
      const result = adminSetPassword(username, newPassword ?? "");
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "setVip") {
      const result = setUserVip(username, !!isVip);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "setEditPermissions") {
      const result = setUserEditPermissions(username, !!canEditCommunity, !!canEditVipZone);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "Accion no valida" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
