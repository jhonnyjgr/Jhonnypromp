"use client";

import { createContext, useContext, useState, useCallback } from "react";
import type { PageView } from "@/types";

interface NavigationContextType {
  currentPage: PageView;
  editingPromptId: string | null;
  navigate: (page: PageView, promptId?: string | null) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageView>("home");
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);

  const navigate = useCallback((page: PageView, promptId: string | null = null) => {
    setCurrentPage(page);
    setEditingPromptId(promptId);
  }, []);

  return (
    <NavigationContext.Provider value={{ currentPage, editingPromptId, navigate }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return context;
}
