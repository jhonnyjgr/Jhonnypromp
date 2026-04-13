export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface Prompt {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: PromptCategory;
  isPublic: boolean;
  copyCount: number;
  createdAt: string;
  updatedAt: string;
}

export type PromptCategory =
  | "Creative Writing"
  | "Programming"
  | "Business"
  | "Education"
  | "Gaming"
  | "Marketing"
  | "AI & ML"
  | "Content"
  | "Other";

export interface PromptWithAuthor extends Prompt {
  authorUsername: string;
}

export type PageView =
  | "home"
  | "login"
  | "register"
  | "my-prompts"
  | "community"
  | "prompt-editor";

export interface AppState {
  currentPage: PageView;
  editingPromptId: string | null;
}

export const CATEGORIES: { value: PromptCategory; emoji: string; label: string }[] = [
  { value: "Creative Writing", emoji: "🎨", label: "Creative Writing" },
  { value: "Programming", emoji: "💻", label: "Programming" },
  { value: "Business", emoji: "📊", label: "Business" },
  { value: "Education", emoji: "🎓", label: "Education" },
  { value: "Gaming", emoji: "🎮", label: "Gaming" },
  { value: "Marketing", emoji: "📱", label: "Marketing" },
  { value: "AI & ML", emoji: "🧠", label: "AI & ML" },
  { value: "Content", emoji: "✍️", label: "Content" },
  { value: "Other", emoji: "🔧", label: "Other" },
];

export function getCategoryEmoji(category: PromptCategory): string {
  return CATEGORIES.find((c) => c.value === category)?.emoji ?? "🔧";
}
