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
} from "lucide-react";
import { toast } from "sonner";
import PromptCard from "./PromptCard";
import type { PromptWithAuthor } from "@/types";
import { CATEGORIES } from "@/types";

interface VipUserData {
  username: string;
  isVip: boolean;
}

export default function CommunityFeed() {
  const { profileName, isVip } = useProfile();
  const { navigate } = useNavigation();
  const [prompts, setPrompts] = useState<PromptWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sort, setSort] = useState<string>("newest");
  const [trending, setTrending] = useState<PromptWithAuthor[]>([]);
  const [vipUsers, setVipUsers] = useState<VipUserData[]>([]);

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
  }, [sort, categoryFilter, search]);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-amber-500" />
            Feed de la Comunidad
          </h1>
          <p className="text-muted-foreground mt-1">
            Descubre y copia prompts compartidos por la comunidad
          </p>
        </div>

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
                    isVipUser={!!isVip && !isOwner}
                    authorIsVip={isAuthorVip(prompt.authorUsername ?? "")}
                    onEdit={!!isVip ? handleVipEdit : undefined}
                    onDelete={!!isVip ? handleVipDelete : undefined}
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
      </motion.div>
    </div>
  );
}

function getCategoryEmoji(category: string): string {
  return CATEGORIES.find((c) => c.value === category)?.emoji ?? "🔧";
}
