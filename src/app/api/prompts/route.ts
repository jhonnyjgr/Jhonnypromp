import { NextRequest, NextResponse } from "next/server";
import {
  getPromptsByUserId,
  getPromptsWithAuthor,
  createPrompt,
} from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import type { PromptCategory } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (userId) {
      const prompts = getPromptsByUserId(userId);
      return NextResponse.json({ prompts });
    }

    const allPrompts = getPromptsWithAuthor();
    return NextResponse.json({ prompts: allPrompts });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Se requiere autenticación" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, content, category, isPublic } = body;

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: "El título, contenido y categoría son obligatorios" },
        { status: 400 }
      );
    }

    if (title.length > 200) {
      return NextResponse.json(
        { error: "El título debe tener menos de 200 caracteres" },
        { status: 400 }
      );
    }

    const validCategories: string[] = ["Escritura Creativa", "Programación", "Negocios", "Educación", "Gaming", "Marketing", "IA y ML", "Contenido", "Otros"];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: "Categoría inválida" },
        { status: 400 }
      );
    }

    const prompt = createPrompt({
      userId: user.id,
      title,
      content,
      category: category as PromptCategory,
      isPublic: isPublic ?? false,
    });

    return NextResponse.json({ prompt }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
