export interface Prompt {
  id: string;
  authorName: string;
  title: string;
  content: string;
  category: PromptCategory;
  isPublic: boolean;
  isVipOnly: boolean;
  imageUrl: string;
  copyCount: number;
  createdAt: string;
  updatedAt: string;
}

export type PromptCategory =
  | "Escritura Creativa"
  | "Programación"
  | "Negocios"
  | "Educación"
  | "Gaming"
  | "Marketing"
  | "IA y ML"
  | "Contenido"
  | "Videos Tutoriales"
  | "Pagina Web"
  | "Otros";

export interface PromptWithAuthor extends Prompt {
  authorUsername: string;
}

export type PageView =
  | "home"
  | "my-prompts"
  | "community"
  | "prompt-editor"
  | "profile";

export const CATEGORIES: { value: PromptCategory; emoji: string; label: string }[] = [
  { value: "Escritura Creativa", emoji: "🎨", label: "Escritura Creativa" },
  { value: "Programación", emoji: "💻", label: "Programación" },
  { value: "Negocios", emoji: "📊", label: "Negocios" },
  { value: "Educación", emoji: "🎓", label: "Educación" },
  { value: "Gaming", emoji: "🎮", label: "Gaming" },
  { value: "Marketing", emoji: "📱", label: "Marketing" },
  { value: "IA y ML", emoji: "🧠", label: "IA y ML" },
  { value: "Contenido", emoji: "✍️", label: "Contenido" },
  { value: "Videos Tutoriales", emoji: "🎬", label: "Videos Tutoriales" },
  { value: "Pagina Web", emoji: "🌐", label: "Pagina Web" },
  { value: "Otros", emoji: "🔧", label: "Otros" },
];

export function getCategoryEmoji(category: PromptCategory): string {
  return CATEGORIES.find((c) => c.value === category)?.emoji ?? "🔧";
}
