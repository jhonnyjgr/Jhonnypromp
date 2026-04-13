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
import {
  Plus,
  Search,
  Filter,
  FileText,
  User,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import PromptCard from "./PromptCard";
import PromptEditor from "./PromptEditor";
import type { PromptWithAuthor } from "@/types";
import { CATEGORIES } from "@/types";

type AuthMode = "login" | "register";

export default function MyPromptsPage() {
  const { profileName, isLoggedIn, login, register, clearProfile } = useProfile();
  const { currentPage, editingPromptId } = useNavigation();
  const [prompts, setPrompts] = useState<PromptWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // Auth state
  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});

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

  const validateFields = () => {
    const errors: typeof fieldErrors = {};
    if (!username.trim()) {
      errors.username = "El nombre de usuario es obligatorio";
    } else if (username.trim().length < 3) {
      errors.username = "Mínimo 3 caracteres";
    } else if (username.trim().length > 30) {
      errors.username = "Máximo 30 caracteres";
    } else if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
      errors.username = "Solo letras, números y guiones bajos (_)";
    }

    if (!password) {
      errors.password = "La contraseña es obligatoria";
    } else if (password.length < 4) {
      errors.password = "Mínimo 4 caracteres";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!validateFields()) return;

    setAuthLoading(true);
    try {
      const result =
        authMode === "register"
          ? await register(username, password)
          : await login(username, password);

      if (result.success) {
        toast.success(
          authMode === "register"
            ? `¡Bienvenido, ${username.trim()}! Tu cuenta fue creada.`
            : `¡Hola de nuevo, ${username.trim()}!`
        );
      } else {
        setAuthError(result.error ?? "Error desconocido");
      }
    } catch {
      setAuthError("Error de conexión. Inténtalo de nuevo.");
    } finally {
      setAuthLoading(false);
    }
  };

  const switchMode = () => {
    setAuthError("");
    setFieldErrors({});
    setPassword("");
    setAuthMode((m) => (m === "register" ? "login" : "register"));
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
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-amber-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/20">
              {authMode === "register" ? (
                <UserPlus className="w-8 h-8 text-white" />
              ) : (
                <LogIn className="w-8 h-8 text-white" />
              )}
            </div>
            <h1 className="text-2xl font-bold">
              {authMode === "register" ? "Crear Cuenta" : "Iniciar Sesión"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {authMode === "register"
                ? "Crea tu cuenta para comenzar a gestionar tus prompts"
                : "Ingresa tus credenciales para acceder a tu cuenta"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="rounded-xl border border-border/50 bg-card p-6 shadow-lg space-y-4">
              {/* Username */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="auth-username">Nombre de usuario</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="auth-username"
                    type="text"
                    placeholder="Ej: jhonny_pro"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: undefined }));
                      if (authError) setAuthError("");
                    }}
                    className={`pl-10 text-base ${fieldErrors.username ? "border-destructive" : ""}`}
                    disabled={authLoading}
                    autoFocus
                  />
                </div>
                {fieldErrors.username && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {fieldErrors.username}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="auth-password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Tu contraseña"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                      if (authError) setAuthError("");
                    }}
                    className={`pl-10 pr-10 text-base ${fieldErrors.password ? "border-destructive" : ""}`}
                    disabled={authLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Server error */}
              {authError && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </motion.div>
              )}

              <Button
                type="submit"
                disabled={!username.trim() || !password || authLoading}
                className="w-full bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-md"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : authMode === "register" ? (
                  <UserPlus className="w-4 h-4 mr-2" />
                ) : (
                  <LogIn className="w-4 h-4 mr-2" />
                )}
                {authMode === "register" ? "Crear Cuenta" : "Iniciar Sesión"}
              </Button>
            </div>

            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={switchMode}
                className="text-sm text-violet-600 dark:text-violet-400 hover:underline font-medium"
              >
                {authMode === "register"
                  ? "¿Ya tienes una cuenta? Inicia sesión"
                  : "¿No tienes cuenta? Regístrate aquí"}
              </button>
              <p className="text-xs text-muted-foreground">
                Tu nombre de usuario identifica tus prompts en la comunidad
              </p>
            </div>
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
