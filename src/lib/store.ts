import fs from "fs";
import path from "path";
import type { User, Prompt, PromptWithAuthor } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");

function readJSON<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeJSON<T>(filename: string, data: T): void {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ==================== USERS ====================

interface UsersData {
  users: User[];
}

export function getUsers(): User[] {
  const data = readJSON<UsersData>("users.json");
  return data.users;
}

export function getUserById(id: string): User | undefined {
  const users = getUsers();
  return users.find((u) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  const users = getUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserByUsername(username: string): User | undefined {
  const users = getUsers();
  return users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
}

export function createUser(
  user: Omit<User, "id" | "createdAt">
): User {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeJSON("users.json", { users });
  return newUser;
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

export function getPromptsByUserId(userId: string): Prompt[] {
  const prompts = getPrompts();
  return prompts.filter((p) => p.userId === userId);
}

export function getPublicPrompts(): Prompt[] {
  const prompts = getPrompts();
  return prompts.filter((p) => p.isPublic);
}

export function getPromptsWithAuthor(): PromptWithAuthor[] {
  const prompts = getPrompts();
  const users = getUsers();
  return prompts.map((p) => {
    const author = users.find((u) => u.id === p.userId);
    return {
      ...p,
      authorUsername: author?.username ?? "Unknown",
    };
  });
}

export function getPublicPromptsWithAuthor(): PromptWithAuthor[] {
  const prompts = getPublicPrompts();
  const users = getUsers();
  return prompts.map((p) => {
    const author = users.find((u) => u.id === p.userId);
    return {
      ...p,
      authorUsername: author?.username ?? "Unknown",
    };
  });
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

export function updatePrompt(
  id: string,
  updates: Partial<Pick<Prompt, "title" | "content" | "category" | "isPublic">>
): Prompt | null {
  const prompts = getPrompts();
  const index = prompts.findIndex((p) => p.id === id);
  if (index === -1) return null;

  prompts[index] = {
    ...prompts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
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
  const users = getUsers();
  const prompts = getPrompts();
  const publicPrompts = prompts.filter((p) => p.isPublic);
  return {
    totalUsers: users.length,
    totalPrompts: prompts.length,
    communityPrompts: publicPrompts.length,
    totalCopies: prompts.reduce((sum, p) => sum + p.copyCount, 0),
  };
}
