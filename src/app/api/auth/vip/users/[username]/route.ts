import { NextRequest, NextResponse } from "next/server";
import { adminDeleteUser, adminSetPhoto, adminSetPassword, setUserVip, setUserEditPermissions, setUserVipWithDuration, getVipRemainingDays } from "@/lib/users-store";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const result = await adminDeleteUser(username);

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
      const result = await adminSetPhoto(username, photoUrl ?? "");
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "setPassword") {
      const result = await adminSetPassword(username, newPassword ?? "");
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "setVip") {
      const result = await setUserVip(username, !!isVip);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "setVipDuration") {
      const days = body.days as number;
      const result = await setUserVipWithDuration(username, days);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, expiryDate: result.expiryDate });
    }

    if (action === "getVipRemaining") {
      const remaining = await getVipRemainingDays(username);
      return NextResponse.json({ success: true, remainingDays: remaining });
    }

    if (action === "setEditPermissions") {
      const result = await setUserEditPermissions(username, !!canEditCommunity, !!canEditVipZone);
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
