"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useProfile } from "@/context/ProfileContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Filter, FileText, User, Loader2 } from "lucide-react";
import { toast } from "sonner";
import PromptCard from "./PromptCard";
import PromptEditor from "./PromptEditor";
import type { PromptWithAuthor } from "@/types";
import { CATEGORIES } from "@/types";

export default function MyPromptsPage() {
  const { profileName, setProfileName } = useProfile();
  const { currentPage, editingPromptId } = useNavigation();
  const [prompts, setPrompts] = useState<PromptWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [setupName, setSetupName] = useState("");
  const [setupLoading, setSetupLoading] = useState(false);

  const fetchPrompts = useCallback(async () => {
    if (!profileName) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/prompts?author=${encodeURIComponent(profileName)}`);
      if (res.ok) {
        const data = await res.json();
        setPrompts(data.prompts);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [profileName]);

  useEffect(() => {
    if (editingPromptId) return;
    fetchPrompts();
  }, [fetchPrompts, editingPromptId]);

  const handleSetupProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupName.trim()) return;
    setSetupLoading(true);
    setTimeout(() => {
      setProfileName(setupName.trim());
      setSetupLoading(false);
      toast.success(`¡Hola, ${setupName.trim()}! Ya puedes crear tus prompts.`);
    }, 400);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPrompts((prev) => prev.filter((p) => p.id !== id));
        toast.success("Prompt eliminado");
      } else {
        toast.error("Error al eliminar el prompt");
      }
    } catch {
      toast.error("Error de red");
    }
  };

  const { navigate } = useNavigation();

  const handleEdit = (id: string) => {
    navigate("prompt-editor", id);
  };

  const handleShareToCommunity = async (id: string) => {
    try {
      const res = await fetch(`/api/prompts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: true }),
      });
      if (res.ok) {
        setPrompts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isPublic: true } : p))
        );
        toast.success("¡Prompt compartido en la comunidad!");
      } else {
        toast.error("Error al compartir el prompt");
      }
    } catch {
      toast.error("Error de red");
    }
  };

  const handleUnshare = async (id: string) => {
    try {
      const res = await fetch(`/api/prompts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: false }),
      });
      if (res.ok) {
        setPrompts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isPublic: false } : p))
        );
        toast.success("Prompt movido a privado");
      } else {
        toast.error("Error al actualizar el prompt");
      }
    } catch {
      toast.error("Error de red");
    }
  };

  const filteredPrompts = prompts.filter((p) => {
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.content.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      categoryFilter === "All" || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  // Profile setup screen (must come before editor check)
  if (!profileName && currentPage !== "community") {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-amber-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <User className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold">¿Cómo te llamas?</h1>
            <p className="text-muted-foreground mt-1">
              Ingresa tu nombre para que se identifique el autor de tus prompts
            </p>
          </div>

          <form onSubmit={handleSetupProfile} className="space-y-4">
            <div className="rounded-xl border border-border/50 bg-card p-6 shadow-lg space-y-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="profileName">Tu nombre de perfil</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="profileName"
                    type="text"
                    placeholder="Ej: Jhonny"
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    className="pl-10 text-base"
                    disabled={setupLoading}
                    autoFocus
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={!setupName.trim() || setupLoading}
                className="w-full bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-md"
              >
                {setupLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <User className="w-4 h-4 mr-2" />
                )}
                Comenzar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              No necesitas registrarte ni contraseña. Solo un nombre para firmar tus prompts.
            </p>
          </form>
        </motion.div>
      </div>
    );
  }

  // If in editor mode (editing existing or creating new)
  if (editingPromptId || currentPage === "prompt-editor") {
    return <PromptEditor promptId={editingPromptId} />;
  }

  // Loading
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-10 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Mis Prompts</h1>
            <p className="text-muted-foreground mt-1">
              {prompts.length} prompt{prompts.length !== 1 ? "s" : ""} de{" "}
              <Badge variant="secondary" className="text-xs align-middle">
                {profileName}
              </Badge>
            </p>
          </div>
          <Button
            onClick={() => navigate("prompt-editor")}
            className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-md"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Prompt
          </Button>
        </div>

        {/* Filters */}
        {prompts.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar en tus prompts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">Todas las Categorías</SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.emoji} {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Prompt Grid */}
        {filteredPrompts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredPrompts.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  isOwner={true}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onShareToCommunity={handleShareToCommunity}
                  onUnshare={handleUnshare}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : prompts.length > 0 ? (
          <div className="text-center py-16">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              Ningún prompt coincide con tu búsqueda
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-2xl bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-violet-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Aún no tienes prompts</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Comienza a construir tu biblioteca de prompts. Crea tu primer prompt
              y organízalo por categoría.
            </p>
            <Button
              onClick={() => navigate("prompt-editor")}
              className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear tu Primer Prompt
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
