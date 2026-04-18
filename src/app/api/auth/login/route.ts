import { NextRequest, NextResponse } from "next/server";
import { authenticateUser, getUserByUsername, checkAndExpireVip, getVipRemainingDays } from "@/lib/users-store";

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

    const result = await authenticateUser(username, password);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 401 }
      );
    }

    // Check VIP expiry before returning data
    const expired = await checkAndExpireVip(result.username!);

    // Fetch user data to return photo and VIP status
    const user = await getUserByUsername(result.username!);
    const profilePhotoUrl = user?.profilePhotoUrl ?? "";
    const isVip = user?.isVip ?? false;
    const canEditCommunity = user?.canEditCommunity ?? false;
    const canEditVipZone = user?.canEditVipZone ?? false;
    const vipExpiryDate = user?.vipExpiryDate ?? "";
    const vipRemainingDays = await getVipRemainingDays(result.username!);

    return NextResponse.json({
      message: "Inicio de sesión exitoso",
      username: result.username,
      profilePhotoUrl,
      isVip,
      canEditCommunity,
      canEditVipZone,
      vipExpiryDate,
      vipRemainingDays,
      vipExpired: expired,
    });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
