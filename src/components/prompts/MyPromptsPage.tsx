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

export default function MyPromptsPage() {
  const { profileName, isLoggedIn, login, register, clearProfile } = useProfile();
  const { currentPage, editingPromptId } = useNavigation();
  const [prompts, setPrompts] = useState<PromptWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // Separate Login state
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginFieldErrors, setLoginFieldErrors] = useState<{ username?: string; password?: string }>({});

  // Separate Register state
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regFieldErrors, setRegFieldErrors] = useState<{ username?: string; password?: string }>({});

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

  const validateLoginFields = () => {
    const errors: { username?: string; password?: string } = {};
    if (!loginUsername.trim()) errors.username = "El nombre de usuario es obligatorio";
    if (!loginPassword) errors.password = "La contrasena es obligatoria";
    setLoginFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegFields = () => {
    const errors: { username?: string; password?: string } = {};
    if (!regUsername.trim()) errors.username = "El nombre de usuario es obligatorio";
    else if (regUsername.trim().length < 3) errors.username = "Minimo 3 caracteres";
    else if (regUsername.trim().length > 30) errors.username = "Maximo 30 caracteres";
    else if (!/^[a-zA-Z0-9_]+$/.test(regUsername.trim())) errors.username = "Solo letras, numeros y guiones bajos (_)";
    if (!regPassword) errors.password = "La contrasena es obligatoria";
    else if (regPassword.length < 4) errors.password = "Minimo 4 caracteres";
    setRegFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!validateLoginFields()) return;
    setLoginLoading(true);
    try {
      const result = await login(loginUsername, loginPassword);
      if (result.success) {
        toast.success(`¡Hola de nuevo, ${loginUsername.trim()}!`);
        setLoginUsername("");
        setLoginPassword("");
      } else {
        setLoginError(result.error ?? "Error desconocido");
      }
    } catch {
      setLoginError("Error de conexion. Intenta de nuevo.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    if (!validateRegFields()) return;
    setRegLoading(true);
    try {
      const result = await register(regUsername, regPassword);
      if (result.success) {
        toast.success(`¡Bienvenido, ${regUsername.trim()}! Tu cuenta fue creada.`);
        setRegUsername("");
        setRegPassword("");
      } else {
        setRegError(result.error ?? "Error desconocido");
      }
    } catch {
      setRegError("Error de conexion. Intenta de nuevo.");
    } finally {
      setRegLoading(false);
    }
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

  // Profile setup screen - Split into two panels
  if (!profileName && currentPage !== "community") {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-4xl"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-amber-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/20">
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Bienvenido a Jhonny Prompt 365
            </h1>
            <p className="text-muted-foreground mt-1">
              Inicia sesion o crea una cuenta para comenzar
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Panel - Login */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="rounded-xl border border-violet-200 dark:border-violet-800/50 bg-card p-6 shadow-lg space-y-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-violet-500" />
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/50 flex items-center justify-center">
                    <LogIn className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Iniciar Sesion</h2>
                    <p className="text-xs text-muted-foreground">Ya tienes una cuenta</p>
                  </div>
                </div>

                {/* Username */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="login-username" className="text-sm">Nombre de usuario</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-username"
                      type="text"
                      placeholder="Ej: jhonny_pro"
                      value={loginUsername}
                      onChange={(e) => {
                        setLoginUsername(e.target.value);
                        if (loginFieldErrors.username) setLoginFieldErrors((p) => ({ ...p, username: undefined }));
                        if (loginError) setLoginError("");
                      }}
                      className={`pl-10 text-sm ${loginFieldErrors.username ? "border-destructive" : ""}`}
                      disabled={loginLoading}
                      autoFocus
                    />
                  </div>
                  {loginFieldErrors.username && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {loginFieldErrors.username}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="login-password" className="text-sm">Contrasena</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showLoginPwd ? "text" : "password"}
                      placeholder="Tu contrasena"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginFieldErrors.password) setLoginFieldErrors((p) => ({ ...p, password: undefined }));
                        if (loginError) setLoginError("");
                      }}
                      className={`pl-10 pr-10 text-sm ${loginFieldErrors.password ? "border-destructive" : ""}`}
                      disabled={loginLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPwd(!showLoginPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {loginFieldErrors.password && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {loginFieldErrors.password}
                    </p>
                  )}
                </div>

                {/* Server error */}
                {loginError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  disabled={!loginUsername.trim() || !loginPassword || loginLoading}
                  className="w-full bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-md"
                >
                  {loginLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4 mr-2" />
                  )}
                  Iniciar Sesion
                </Button>
              </div>
            </form>

            {/* Right Panel - Register */}
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/50 bg-card p-6 shadow-lg space-y-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-amber-400" />
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Registrarse</h2>
                    <p className="text-xs text-muted-foreground">Crea una cuenta nueva</p>
                  </div>
                </div>

                {/* Username */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="reg-username" className="text-sm">Nombre de usuario</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="reg-username"
                      type="text"
                      placeholder="Ej: jhonny_pro"
                      value={regUsername}
                      onChange={(e) => {
                        setRegUsername(e.target.value);
                        if (regFieldErrors.username) setRegFieldErrors((p) => ({ ...p, username: undefined }));
                        if (regError) setRegError("");
                      }}
                      className={`pl-10 text-sm ${regFieldErrors.username ? "border-destructive" : ""}`}
                      disabled={regLoading}
                    />
                  </div>
                  {regFieldErrors.username && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {regFieldErrors.username}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="reg-password" className="text-sm">Contrasena</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="reg-password"
                      type={showRegPwd ? "text" : "password"}
                      placeholder="Minimo 4 caracteres"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (regFieldErrors.password) setRegFieldErrors((p) => ({ ...p, password: undefined }));
                        if (regError) setRegError("");
                      }}
                      className={`pl-10 pr-10 text-sm ${regFieldErrors.password ? "border-destructive" : ""}`}
                      disabled={regLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPwd(!showRegPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showRegPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {regFieldErrors.password && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {regFieldErrors.password}
                    </p>
                  )}
                </div>

                {/* Server error */}
                {regError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{regError}</span>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  disabled={!regUsername.trim() || !regPassword || regLoading}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-600 hover:to-amber-500 text-black font-semibold shadow-md"
                >
                  {regLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4 mr-2" />
                  )}
                  Crear Cuenta
                </Button>
              </div>
            </form>
          </div>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Tu nombre de usuario identifica tus prompts en la comunidad
          </p>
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
