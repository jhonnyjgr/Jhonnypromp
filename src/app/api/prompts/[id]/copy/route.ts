import { NextRequest, NextResponse } from "next/server";
import { incrementCopyCount } from "@/lib/store";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prompt = await incrementCopyCount(id);
    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Contador de copias incrementado",
      copyCount: prompt.copyCount,
    });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
