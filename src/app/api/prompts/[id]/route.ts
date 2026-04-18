import { NextRequest, NextResponse } from "next/server";
import { getPromptById, updatePrompt, deletePrompt } from "@/lib/store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prompt = await getPromptById(id);
    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      prompt: {
        ...prompt,
        authorUsername: prompt.authorName,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existingPrompt = await getPromptById(id);
    if (!existingPrompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const updated = await updatePrompt(id, body);

    if (!updated) {
      return NextResponse.json(
        { error: "Error al actualizar el prompt" },
        { status: 500 }
      );
    }

    return NextResponse.json({ prompt: updated });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existingPrompt = await getPromptById(id);
    if (!existingPrompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    const success = await deletePrompt(id);
    if (!success) {
      return NextResponse.json(
        { error: "Error al eliminar el prompt" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Prompt eliminado exitosamente" });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
