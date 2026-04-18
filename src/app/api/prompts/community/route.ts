import { NextRequest, NextResponse } from "next/server";
import {
  getPublicPromptsWithAuthor,
  getPublicVipPromptsWithAuthor,
  getPublicNonVipPromptsWithAuthor,
} from "@/lib/store";
import type { PromptCategory } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const sort = searchParams.get("sort") ?? "newest";
    const search = searchParams.get("search") ?? "";
    const vipOnly = searchParams.get("vipOnly") === "true";

    let prompts = vipOnly
      ? await getPublicVipPromptsWithAuthor()
      : await getPublicNonVipPromptsWithAuthor();

    // Filter by category
    if (category && category !== "All") {
      prompts = prompts.filter((p) => p.category === category);
    }

    // Filter by search
    if (search) {
      const lowerSearch = search.toLowerCase();
      prompts = prompts.filter(
        (p) =>
          p.title.toLowerCase().includes(lowerSearch) ||
          p.content.toLowerCase().includes(lowerSearch) ||
          p.authorUsername.toLowerCase().includes(lowerSearch)
      );
    }

    // Sort
    if (sort === "popular") {
      prompts.sort((a, b) => b.copyCount - a.copyCount);
    } else {
      prompts.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return NextResponse.json({ prompts });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
