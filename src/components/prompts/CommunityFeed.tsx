"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useProfile } from "@/context/ProfileContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Search,
  Filter,
  TrendingUp,
  Clock,
  ArrowUpDown,
  Sparkles,
  FileText,
  Crown,
  Lock,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import PromptCard from "./PromptCard";
import type { PromptWithAuthor } from "@/types";
import { CATEGORIES } from "@/types";

interface VipUserData {
  username: string;
  isVip: boolean;
}

type TabView = "community" | "vip";

export default function CommunityFeed() {
  const { profileName, isVip, canEditCommunity, canEditVipZone } = useProfile();
  const { navigate } = useNavigation();
  const [prompts, setPrompts] = useState<PromptWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sort, setSort] = useState<string>("newest");
  const [trending, setTrending] = useState<PromptWithAuthor[]>([]);
  const [vipUsers, setVipUsers] = useState<VipUserData[]>([]);
  const [activeTab, setActiveTab] = useState<TabView>("community");

  // Fetch VIP users to show badges on authors
  useEffect(() => {
    fetch("/api/auth/users")
      .then((res) => res.json())
      .then((data) => {
        if (data.users) {
          setVipUsers(data.users.map((u: VipUserData) => ({ username: u.username.toLowerCase(), isVip: !!u.isVip })));
        }
      })
      .catch(() => {});
  }, []);

  const isAuthorVip = (username: string): boolean => {
    return vipUsers.some((u) => u.username === username.toLowerCase() && u.isVip);
  };

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        sort,
        ...(categoryFilter !== "All" && { category: categoryFilter }),
        ...(search && { search }),
        ...(activeTab === "vip" && { vipOnly: "true" }),
      });
      const res = await fetch(`/api/prompts/community?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPrompts(data.prompts);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [sort, categoryFilter, search, activeTab]);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  useEffect(() => {
    fetch("/api/prompts/community?sort=popular")
      .then((res) => res.json())
      .then((data) => setTrending(data.prompts.slice(0, 3)))
      .catch(() => {});
  }, []);

  const handleVipEdit = (id: string) => {
    navigate("prompt-editor", id);
  };

  const handleVipDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPrompts((prev) => prev.filter((p) => p.id !== id));
        toast.success("Prompt eliminado de la comunidad");
      } else {
        toast.error("Error al eliminar el prompt");
      }
    } catch {
      toast.error("Error de red");
    }
  };

  // Determine edit permissions based on current tab and user permissions
  const currentCanEdit = activeTab === "vip" ? canEditVipZone : canEditCommunity;

  const trendingCategories = prompts.reduce(
    (acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const topCategories = Object.entries(trendingCategories)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const handleTabChange = (tab: TabView) => {
    setActiveTab(tab);
    setSearch("");
    setCategoryFilter("All");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-amber-500" />
            Feed de la Comunidad
          </h1>
          <p className="text-muted-foreground mt-1">
            Descubre y copia prompts compartidos por la comunidad
          </p>
        </div>

        {/* Tabs: Comunidad / VIP Premium */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => handleTabChange("community")}
            className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "community"
                ? "bg-violet-600 text-white shadow-md shadow-violet-500/25"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Comunidad
          </button>
          <button
            onClick={() => handleTabChange("vip")}
            className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "vip"
                ? "bg-gradient-to-r from-amber-500 to-amber-400 text-amber-950 shadow-md shadow-amber-500/25"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Crown className="w-4 h-4" />
            Zona VIP Premium
            {!isVip && (
              <Lock className="w-3 h-3 opacity-60" />
            )}
            {isVip && (
              <Shield className="w-3 h-3" />
            )}
          </button>
        </div>

        {/* VIP Locked View for non-VIP users */}
        {activeTab === "vip" && !isVip && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-20 px-4"
          >
            <div className="relative mb-6">
              <div className="absolute -inset-4 bg-gradient-to-br from-amber-400/20 to-violet-500/20 rounded-full blur-2xl" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
                <Crown className="w-12 h-12 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">
              Zona VIP Premium
            </h2>
            <p className="text-muted-foreground text-center max-w-md mb-6 leading-relaxed">
              Esta seccion es exclusiva para usuarios VIP Premium. Solo los usuarios con el emblema VIP pueden acceder a contenido premium y publicar en esta zona exclusiva.
            </p>
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <Lock className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                Necesitas ser usuario VIP para acceder
              </span>
            </div>
          </motion.div>
        )}

        {/* VIP Access Granted View */}
        {activeTab === "vip" && isVip && (
          <>
            {/* VIP Header */}
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-violet-500/10 border border-amber-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-md shadow-amber-500/20">
                  <Crown className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    Zona VIP Premium
                    <Shield className="w-4 h-4 text-amber-500" />
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Contenido exclusivo de creadores VIP. Publica tus mejores prompts aqui.
                  </p>
                </div>
              </div>
            </div>

            {/* VIP Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar prompts VIP..."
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
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-full sm:w-48">
                  <ArrowUpDown className="w-4 h-4 mr-2 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">
                    <Clock className="w-3.5 h-3.5 mr-1.5 inline" />
                    Más Recientes
                  </SelectItem>
                  <SelectItem value="popular">
                    <TrendingUp className="w-3.5 h-3.5 mr-1.5 inline" />
                    Más Populares
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* VIP Results count */}
            {!loading && (
              <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5">
                <Crown className="w-3 h-3 text-amber-500" />
                {prompts.length} prompt{prompts.length !== 1 ? "s" : ""} VIP premium
              </p>
            )}

            {/* VIP Prompt Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-52 rounded-xl" />
                ))}
              </div>
            ) : prompts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {prompts.map((prompt) => {
                    const isOwner = profileName?.toLowerCase() === prompt.authorUsername?.toLowerCase();
                    return (
                      <PromptCard
                        key={prompt.id}
                        prompt={prompt}
                        showAuthor={true}
                        isOwner={isOwner}
                        isVipUser={!!currentCanEdit && !isOwner}
                        authorIsVip={isAuthorVip(prompt.authorUsername ?? "")}
                        onEdit={!!currentCanEdit ? handleVipEdit : undefined}
                        onDelete={!!currentCanEdit ? handleVipDelete : undefined}
                      />
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-20">
                <Crown className="w-12 h-12 text-amber-500/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay prompts VIP aun</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Se el primero en publicar contenido premium en la zona VIP.
                </p>
              </div>
            )}
          </>
        )}

        {/* Normal Community Feed (tab === "community") */}
        {activeTab === "community" && (
          <>
            {/* Trending Section */}
            {trending.length > 0 && !search && categoryFilter === "All" && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-amber-500" />
                  Tendencias Ahora
                </h2>
                <div className="flex gap-2 flex-wrap">
                  {trending.map((p) => (
                    <Badge
                      key={p.id}
                      variant="secondary"
                      className="cursor-pointer hover:bg-violet-100 dark:hover:bg-violet-950/50 transition-colors px-3 py-1.5 text-sm"
                      onClick={() => setSearch(p.title.split(" ").slice(0, 3).join(" "))}
                    >
                      {getCategoryEmoji(p.category)} {p.title}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {p.copyCount} copias
                      </span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar prompts por título, contenido o autor..."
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
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-full sm:w-48">
                  <ArrowUpDown className="w-4 h-4 mr-2 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">
                    <Clock className="w-3.5 h-3.5 mr-1.5 inline" />
                    Más Recientes
                  </SelectItem>
                  <SelectItem value="popular">
                    <TrendingUp className="w-3.5 h-3.5 mr-1.5 inline" />
                    Más Populares
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Popular Categories */}
            {topCategories.length > 0 && !search && (
              <div className="flex gap-2 flex-wrap mb-6">
                {topCategories.map(([cat, count]) => {
                  const catInfo = CATEGORIES.find((c) => c.value === cat);
                  return (
                    <Badge
                      key={cat}
                      variant={categoryFilter === cat ? "default" : "outline"}
                      className={`cursor-pointer transition-colors ${
                        categoryFilter === cat
                          ? "bg-violet-600 text-white hover:bg-violet-700"
                          : "hover:bg-violet-50 dark:hover:bg-violet-950/30"
                      }`}
                      onClick={() =>
                        setCategoryFilter(categoryFilter === cat ? "All" : cat)
                      }
                    >
                      {catInfo?.emoji ?? "🔧"} {cat} ({count})
                    </Badge>
                  );
                })}
              </div>
            )}

            {/* Results count */}
            {!loading && (
              <p className="text-xs text-muted-foreground mb-4">
                {prompts.length} prompt{prompts.length !== 1 ? "s" : ""} encontrado{prompts.length !== 1 ? "s" : ""}
              </p>
            )}

            {/* Prompt Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-52 rounded-xl" />
                ))}
              </div>
            ) : prompts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {prompts.map((prompt) => {
                    const isOwner = profileName?.toLowerCase() === prompt.authorUsername?.toLowerCase();
                    return (
                      <PromptCard
                        key={prompt.id}
                        prompt={prompt}
                        showAuthor={true}
                        isOwner={isOwner}
                        isVipUser={!!currentCanEdit && !isOwner}
                        authorIsVip={isAuthorVip(prompt.authorUsername ?? "")}
                        onEdit={!!currentCanEdit ? handleVipEdit : undefined}
                        onDelete={!!currentCanEdit ? handleVipDelete : undefined}
                      />
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-20">
                <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No se encontraron prompts</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Intenta ajustar tu búsqueda o filtro para encontrar lo que
                  estás buscando.
                </p>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}

function getCategoryEmoji(category: string): string {
  return CATEGORIES.find((c) => c.value === category)?.emoji ?? "🔧";
}
