import { NextRequest, NextResponse } from "next/server";
import {
  getPromptsByAuthor,
  getPromptsWithAuthor,
  createPrompt,
} from "@/lib/store";
import type { PromptCategory } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const author = searchParams.get("author");

    if (author) {
      const prompts = await getPromptsByAuthor(author);
      return NextResponse.json({ prompts });
    }

    const allPrompts = await getPromptsWithAuthor();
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
    const body = await request.json();
    const { title, content, category, isPublic, isVipOnly, imageUrl, authorName } = body;

    if (!title || !content || !category || !authorName) {
      return NextResponse.json(
        { error: "El título, contenido, categoría y nombre de autor son obligatorios" },
        { status: 400 }
      );
    }

    if (title.length > 200) {
      return NextResponse.json(
        { error: "El título debe tener menos de 200 caracteres" },
        { status: 400 }
      );
    }

    const validCategories: string[] = [
      "Escritura Creativa", "Programación", "Negocios", "Educación",
      "Gaming", "Marketing", "IA y ML", "Contenido", "Videos Tutoriales", "Pagina Web", "Otros",
    ];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: "Categoría inválida" },
        { status: 400 }
      );
    }

    // VIP-only prompts are always public
    const finalIsPublic = isVipOnly ? true : (isPublic ?? false);

    const prompt = await createPrompt({
      authorName,
      title,
      content,
      category: category as PromptCategory,
      isPublic: finalIsPublic,
      isVipOnly: isVipOnly ?? false,
      imageUrl: imageUrl ?? "",
    });

    return NextResponse.json({ prompt }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
