"use client";

import React from "react";
import { motion } from "framer-motion";
import { useNavigation } from "@/context/NavigationContext";
import { useProfile } from "@/context/ProfileContext";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Sparkles, ArrowRight, Users, BookOpen } from "lucide-react";

export default function HeroSection() {
  const { navigate } = useNavigation();
  const { profileName } = useProfile();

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
        {/* Ambient glow orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-400/8 rounded-full blur-3xl" />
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
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-100 to-amber-50 dark:from-violet-950/60 dark:to-amber-950/30 border border-violet-200/50 dark:border-violet-800/30 text-violet-700 dark:text-violet-300 text-xs font-semibold w-fit shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Tu compañero diario de prompts
              </div>
            </motion.div>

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
              <span className="font-semibold text-foreground">Jhonny Prompt 365</span> es tu plataforma
              todo en uno para gestionar prompts de IA. Construye tu biblioteca personal,
              descubre los favoritos de la comunidad y nunca pierdas un buen prompt otra vez.
            </p>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap gap-2"
            >
              {[
                { label: "Registro rápido", icon: "⚡" },
                { label: "Comparte con la comunidad", icon: "🌍" },
                { label: "Links e imágenes", icon: "🔗" },
                { label: "Comparte en redes sociales", icon: "📱" },
              ].map((pill) => (
                <span
                  key={pill.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/60 text-xs font-medium text-muted-foreground border border-border/30"
                >
                  <span>{pill.icon}</span>
                  {pill.label}
                </span>
              ))}
            </motion.div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                onClick={() => navigate("my-prompts")}
                size="lg"
                className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-shadow"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                {profileName ? "Mis Prompts" : "Comenzar Gratis"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                onClick={() => navigate("community")}
                variant="outline"
                size="lg"
                className="border-violet-300 dark:border-violet-700 hover:bg-violet-50 dark:hover:bg-violet-950/30"
              >
                <Users className="w-4 h-4 mr-2" />
                Ver Comunidad
              </Button>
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
              <div className="absolute -inset-6 bg-gradient-to-r from-violet-500/20 via-transparent to-amber-500/20 rounded-3xl blur-3xl" />
              <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-violet-500/10 border border-violet-200/50 dark:border-violet-800/30">
                <Image
                  src="/hero-bg.png"
                  alt="Jhonny Prompt 365"
                  width={1344}
                  height={768}
                  className="w-full h-auto"
                  priority
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-background/10 to-transparent" />
              </div>

              {/* Floating badge 1 */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-4 -left-4 bg-card rounded-xl shadow-lg border border-border p-3 flex items-center gap-2"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-sm">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold">365 Prompts</p>
                  <p className="text-[10px] text-muted-foreground">Uno para cada día</p>
                </div>
              </motion.div>

              {/* Floating badge 2 */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -top-2 -right-2 bg-card rounded-xl shadow-lg border border-border p-3 flex items-center gap-2"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-sm">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold">Comparte</p>
                  <p className="text-[10px] text-muted-foreground">Con la comunidad</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Globe({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}
