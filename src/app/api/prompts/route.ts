import { NextRequest, NextResponse } from "next/server";
import {
  getPromptsByUserId,
  getPromptsWithAuthor,
  createPrompt,
  getCurrentUser,
} from "@/lib/store";
import { simpleHash, safeUser } from "@/lib/auth";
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
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, content, category, isPublic } = body;

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: "Title, content, and category are required" },
        { status: 400 }
      );
    }

    if (title.length > 200) {
      return NextResponse.json(
        { error: "Title must be under 200 characters" },
        { status: 400 }
      );
    }

    if (!Object.values(["Creative Writing", "Programming", "Business", "Education", "Gaming", "Marketing", "AI & ML", "Content", "Other"]).includes(category)) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 }
      );
    }

    // Re-lookup user with password for store consistency
    const fullUser = { ...user, password: simpleHash("placeholder") };
    const prompt = createPrompt({
      userId: fullUser.id,
      title,
      content,
      category: category as PromptCategory,
      isPublic: isPublic ?? false,
    });

    return NextResponse.json({ prompt }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
