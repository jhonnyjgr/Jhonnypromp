"use client";

import React from "react";
import { motion } from "framer-motion";
import { useNavigation } from "@/context/NavigationContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Sparkles, ArrowRight, Users, BookOpen } from "lucide-react";

export default function HeroSection() {
  const { navigate } = useNavigation();
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-background to-amber-50/30 dark:from-violet-950/30 dark:via-background dark:to-amber-950/10" />
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, oklch(0.541 0.281 293.009) 1px, transparent 1px),
                            radial-gradient(circle at 75% 75%, oklch(0.769 0.188 70.08) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-6"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-100 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 text-xs font-medium w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              Tu compañero diario de prompts
            </div>

            {/* Heading */}
            <div className="flex flex-col gap-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Crea. Guarda.{" "}
                <span className="gradient-text">Comparte.</span>
                <br />
                <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-muted-foreground">
                  Todos los días del año.
                </span>
              </h1>
            </div>

            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Jhonny Prompt 365 es tu plataforma todo en uno para gestionar prompts de IA.
              Construye tu biblioteca personal, descubre los favoritos de la comunidad
              y nunca pierdas un buen prompt otra vez.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 pt-2">
              {user ? (
                <>
                  <Button
                    onClick={() => navigate("my-prompts")}
                    size="lg"
                    className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-lg shadow-violet-500/25"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Mis Prompts
                  </Button>
                  <Button
                    onClick={() => navigate("community")}
                    variant="outline"
                    size="lg"
                    className="border-violet-300 dark:border-violet-700"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Ver Comunidad
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={() => navigate("register")}
                    size="lg"
                    className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-lg shadow-violet-500/25"
                  >
                    Comenzar Gratis
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Button
                    onClick={() => navigate("community")}
                    variant="outline"
                    size="lg"
                    className="border-violet-300 dark:border-violet-700"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Ver Comunidad
                  </Button>
                </>
              )}
            </div>
          </motion.div>

          {/* Right: Image / Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative">
              {/* Glow */}
              <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/20 to-amber-500/20 rounded-3xl blur-3xl" />
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-violet-200/50 dark:border-violet-800/30">
                <Image
                  src="/hero-bg.png"
                  alt="Jhonny Prompt 365"
                  width={1344}
                  height={768}
                  className="w-full h-auto"
                  priority
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
              </div>
              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-4 -left-4 bg-card rounded-xl shadow-lg border border-border p-3 flex items-center gap-2"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold">365 Prompts</p>
                  <p className="text-[10px] text-muted-foreground">Uno para cada día</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
