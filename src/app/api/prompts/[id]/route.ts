import { NextRequest, NextResponse } from "next/server";
import { getPromptById, updatePrompt, deletePrompt, getUserById } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prompt = getPromptById(id);
    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    const author = getUserById(prompt.userId);
    return NextResponse.json({
      prompt: {
        ...prompt,
        authorUsername: author?.username ?? "Desconocido",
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
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Se requiere autenticación" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existingPrompt = getPromptById(id);
    if (!existingPrompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    if (existingPrompt.userId !== user.id) {
      return NextResponse.json(
        { error: "Solo puedes editar tus propios prompts" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const updated = updatePrompt(id, body);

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
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Se requiere autenticación" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existingPrompt = getPromptById(id);
    if (!existingPrompt) {
      return NextResponse.json(
        { error: "Prompt no encontrado" },
        { status: 404 }
      );
    }

    if (existingPrompt.userId !== user.id) {
      return NextResponse.json(
        { error: "Solo puedes eliminar tus propios prompts" },
        { status: 403 }
      );
    }

    const success = deletePrompt(id);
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
