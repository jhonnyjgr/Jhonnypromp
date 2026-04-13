"use client";

import React, { useEffect, useState } from "react";
import { useNavigation } from "@/context/NavigationContext";
import { useAuth } from "@/context/AuthContext";
import HeroSection from "./HeroSection";
import FeaturesSection from "./FeaturesSection";
import StatsSection from "./StatsSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Copy, ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { PromptWithAuthor } from "@/types";
import { getCategoryEmoji } from "@/types";

export default function HomePage() {
  const { navigate } = useNavigation();
  const { user } = useAuth();
  const [trendingPrompts, setTrendingPrompts] = useState<PromptWithAuthor[]>(
    []
  );

  useEffect(() => {
    fetch("/api/prompts/community?sort=popular")
      .then((res) => res.json())
      .then((data) => setTrendingPrompts(data.prompts.slice(0, 3)))
      .catch(() => {});
  }, []);

  const handleCopy = async (prompt: PromptWithAuthor) => {
    try {
      await fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" });
      await navigator.clipboard.writeText(prompt.content);
      toast.success("¡Prompt copiado al portapapeles!");
    } catch {
      toast.error("Error al copiar el prompt");
    }
  };

  return (
    <div className="flex flex-col gap-0">
      <HeroSection />
      <FeaturesSection />

      {/* Sección de Prompts en Tendencia */}
      <section className="py-16 sm:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10"
          >
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-amber-500" />
                Prompts en Tendencia
              </h2>
              <p className="text-muted-foreground mt-1">
                Los prompts más copiados de la comunidad
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate("community")}
              className="border-violet-300 dark:border-violet-700"
            >
              Ver Todos
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingPrompts.map((prompt, i) => (
              <motion.div
                key={prompt.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg hover:shadow-violet-500/5 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base font-semibold line-clamp-1">
                        {prompt.title}
                      </CardTitle>
                      <Badge
                        variant="secondary"
                        className="text-xs shrink-0"
                      >
                        {getCategoryEmoji(prompt.category)}{" "}
                        {prompt.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {prompt.content}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-border/50">
                      <span className="text-xs text-muted-foreground">
                        por @{prompt.authorUsername}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Copy className="w-3 h-3" />
                          {prompt.copyCount}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCopy(prompt)}
                          className="h-7 px-2 text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300"
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          Copiar
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {trendingPrompts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              Cargando prompts en tendencia...
            </div>
          )}
        </div>
      </section>

      <StatsSection />

      {/* Sección CTA */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto"
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              ¿Listo para organizar tus{" "}
              <span className="gradient-text">prompts</span>?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Únete a Jhonny Prompt 365 hoy y comienza a construir tu biblioteca
              personal de prompts. Es gratis para empezar.
            </p>
            {user ? (
              <Button
                onClick={() => navigate("my-prompts")}
                size="lg"
                className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-lg shadow-violet-500/25"
              >
                Ir a Mis Prompts
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={() => navigate("register")}
                size="lg"
                className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-lg shadow-violet-500/25"
              >
                Crear Cuenta Gratis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
