import { supabase } from "@/lib/supabase";
import type { Prompt, PromptWithAuthor } from "@/types";

function mapDbRowToPrompt(row: Record<string, unknown>): Prompt {
  return {
    id: row.id as string,
    authorName: row.author_name as string,
    title: row.title as string,
    content: row.content as string,
    category: row.category as Prompt["category"],
    isPublic: row.is_public as boolean,
    isVipOnly: row.is_vip_only as boolean,
    imageUrl: row.image_url as string,
    copyCount: (row.copy_count as number) ?? 0,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

// ==================== PROMPTS ====================

export async function getPrompts(): Promise<Prompt[]> {
  const { data, error } = await supabase
    .from("prompts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapDbRowToPrompt);
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  const { data, error } = await supabase
    .from("prompts")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return undefined;
  return mapDbRowToPrompt(data);
}

export async function getPromptsByAuthor(authorName: string): Promise<Prompt[]> {
  const { data, error } = await supabase
    .from("prompts")
    .select("*")
    .ilike("author_name", authorName)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapDbRowToPrompt);
}

export async function getPublicPrompts(): Promise<Prompt[]> {
  const { data, error } = await supabase
    .from("prompts")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapDbRowToPrompt);
}

export async function getPromptsWithAuthor(): Promise<PromptWithAuthor[]> {
  const prompts = await getPrompts();
  return prompts.map((p) => ({
    ...p,
    authorUsername: p.authorName,
  }));
}

export async function getPublicPromptsWithAuthor(): Promise<PromptWithAuthor[]> {
  const prompts = await getPublicPrompts();
  return prompts.map((p) => ({
    ...p,
    authorUsername: p.authorName,
  }));
}

export async function createPrompt(
  prompt: Omit<Prompt, "id" | "createdAt" | "updatedAt" | "copyCount">
): Promise<Prompt> {
  const id = `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const { data, error } = await supabase
    .from("prompts")
    .insert({
      id,
      author_name: prompt.authorName,
      title: prompt.title,
      content: prompt.content,
      category: prompt.category,
      is_public: prompt.isPublic,
      is_vip_only: prompt.isVipOnly,
      image_url: prompt.imageUrl,
      copy_count: 0,
    })
    .select()
    .single();

  if (error || !data) {
    // Return a fallback prompt object
    const now = new Date().toISOString();
    return {
      ...prompt,
      id,
      copyCount: 0,
      createdAt: now,
      updatedAt: now,
    };
  }

  return mapDbRowToPrompt(data);
}

export async function getPublicVipPromptsWithAuthor(): Promise<PromptWithAuthor[]> {
  const { data, error } = await supabase
    .from("prompts")
    .select("*")
    .eq("is_public", true)
    .eq("is_vip_only", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => {
    const p = mapDbRowToPrompt(row);
    return { ...p, authorUsername: p.authorName };
  });
}

export async function getPublicNonVipPromptsWithAuthor(): Promise<PromptWithAuthor[]> {
  const { data, error } = await supabase
    .from("prompts")
    .select("*")
    .eq("is_public", true)
    .eq("is_vip_only", false)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => {
    const p = mapDbRowToPrompt(row);
    return { ...p, authorUsername: p.authorName };
  });
}

export async function updatePrompt(
  id: string,
  updates: Partial<Pick<Prompt, "title" | "content" | "category" | "isPublic" | "isVipOnly" | "imageUrl">>
): Promise<Prompt | null> {
  const existing = await getPromptById(id);
  if (!existing) return null;

  const dbUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.title !== undefined) dbUpdates.title = updates.title;
  if (updates.content !== undefined) dbUpdates.content = updates.content;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl;

  // Handle VIP-only / public logic
  const finalIsVipOnly = updates.isVipOnly !== undefined ? updates.isVipOnly : existing.isVipOnly;
  const finalIsPublic = finalIsVipOnly ? true : (updates.isPublic !== undefined ? updates.isPublic : existing.isPublic);

  dbUpdates.is_public = finalIsPublic;
  dbUpdates.is_vip_only = finalIsVipOnly;

  const { data, error } = await supabase
    .from("prompts")
    .update(dbUpdates)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return mapDbRowToPrompt(data);
}

export async function deletePrompt(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("prompts")
    .delete()
    .eq("id", id);

  return !error;
}

export async function incrementCopyCount(id: string): Promise<Prompt | null> {
  // First fetch current copy count
  const existing = await getPromptById(id);
  if (!existing) return null;

  const { data, error } = await supabase
    .from("prompts")
    .update({ copy_count: existing.copyCount + 1 })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return mapDbRowToPrompt(data);
}

export async function getStats() {
  const prompts = await getPrompts();
  const publicPrompts = prompts.filter((p) => p.isPublic);
  const uniqueAuthors = new Set(prompts.map((p) => p.authorName.toLowerCase()));
  return {
    totalAuthors: uniqueAuthors.size,
    totalPrompts: prompts.length,
    communityPrompts: publicPrompts.length,
    totalCopies: prompts.reduce((sum, p) => sum + p.copyCount, 0),
  };
}
