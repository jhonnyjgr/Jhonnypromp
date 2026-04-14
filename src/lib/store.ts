import fs from "fs";
import path from "path";
import type { Prompt, PromptWithAuthor } from "@/types";
import { ensureDataFiles, getDataDir } from "@/lib/data-init";

const DATA_DIR = getDataDir();

function readJSON<T>(filename: string): T {
  ensureDataFiles();
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeJSON<T>(filename: string, data: T): void {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ==================== PROMPTS ====================

interface PromptsData {
  prompts: Prompt[];
}

export function getPrompts(): Prompt[] {
  const data = readJSON<PromptsData>("prompts.json");
  return data.prompts;
}

export function getPromptById(id: string): Prompt | undefined {
  const prompts = getPrompts();
  return prompts.find((p) => p.id === id);
}

export function getPromptsByAuthor(authorName: string): Prompt[] {
  const prompts = getPrompts();
  return prompts.filter(
    (p) => p.authorName.toLowerCase() === authorName.toLowerCase()
  );
}

export function getPublicPrompts(): Prompt[] {
  const prompts = getPrompts();
  return prompts.filter((p) => p.isPublic);
}

export function getPromptsWithAuthor(): PromptWithAuthor[] {
  const prompts = getPrompts();
  return prompts.map((p) => ({
    ...p,
    authorUsername: p.authorName,
  }));
}

export function getPublicPromptsWithAuthor(): PromptWithAuthor[] {
  const prompts = getPublicPrompts();
  return prompts.map((p) => ({
    ...p,
    authorUsername: p.authorName,
  }));
}

export function createPrompt(
  prompt: Omit<Prompt, "id" | "createdAt" | "updatedAt" | "copyCount">
): Prompt {
  const prompts = getPrompts();
  const now = new Date().toISOString();
  const newPrompt: Prompt = {
    ...prompt,
    id: `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    copyCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  prompts.push(newPrompt);
  writeJSON("prompts.json", { prompts });
  return newPrompt;
}

export function getPublicVipPromptsWithAuthor(): PromptWithAuthor[] {
  const prompts = getPrompts();
  return prompts
    .filter((p) => p.isPublic && p.isVipOnly)
    .map((p) => ({
      ...p,
      authorUsername: p.authorName,
    }));
}

export function getPublicNonVipPromptsWithAuthor(): PromptWithAuthor[] {
  const prompts = getPrompts();
  return prompts
    .filter((p) => p.isPublic && !p.isVipOnly)
    .map((p) => ({
      ...p,
      authorUsername: p.authorName,
    }));
}

export function updatePrompt(
  id: string,
  updates: Partial<Pick<Prompt, "title" | "content" | "category" | "isPublic" | "isVipOnly" | "imageUrl">>
): Prompt | null {
  const prompts = getPrompts();
  const index = prompts.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const updatedPrompt: Prompt = {
    ...prompts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  // If VIP-only is toggled on, automatically make it public
  if (updatedPrompt.isVipOnly) {
    updatedPrompt.isPublic = true;
  }
  prompts[index] = updatedPrompt;
  writeJSON("prompts.json", { prompts });
  return prompts[index];
}

export function deletePrompt(id: string): boolean {
  const prompts = getPrompts();
  const filtered = prompts.filter((p) => p.id !== id);
  if (filtered.length === prompts.length) return false;
  writeJSON("prompts.json", { prompts: filtered });
  return true;
}

export function incrementCopyCount(id: string): Prompt | null {
  const prompts = getPrompts();
  const index = prompts.findIndex((p) => p.id === id);
  if (index === -1) return null;

  prompts[index].copyCount += 1;
  writeJSON("prompts.json", { prompts });
  return prompts[index];
}

export function getStats() {
  const prompts = getPrompts();
  const publicPrompts = prompts.filter((p) => p.isPublic);
  const uniqueAuthors = new Set(prompts.map((p) => p.authorName.toLowerCase()));
  return {
    totalAuthors: uniqueAuthors.size,
    totalPrompts: prompts.length,
    communityPrompts: publicPrompts.length,
    totalCopies: prompts.reduce((sum, p) => sum + p.copyCount, 0),
  };
}
