"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Share2,
  Search,
  Shield,
  Zap,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Biblioteca Personal",
    description:
      "Organiza tus prompts con categorías, etiquetas y un editor completo. Nunca pierdas un buen prompt de nuevo.",
    color: "from-violet-500 to-violet-600",
  },
  {
    icon: Share2,
    title: "Compartir con la Comunidad",
    description:
      "Comparte tus mejores prompts con la comunidad y descubre lo que otros están creando.",
    color: "from-amber-500 to-amber-600",
  },
  {
    icon: Search,
    title: "Búsqueda Inteligente",
    description:
      "Encuentra prompts al instante por categoría, palabra clave o popularidad. Filtra y ordena a tu manera.",
    color: "from-emerald-500 to-emerald-600",
  },
  {
    icon: Shield,
    title: "Control de Privacidad",
    description:
      "Mantén tus prompts privados o compártelos públicamente. Tú decides qué ve la comunidad.",
    color: "from-blue-500 to-blue-600",
  },
  {
    icon: Zap,
    title: "Copia Rápida",
    description:
      "Copia al portapapeles con un solo clic. Usa los prompts al instante en ChatGPT, Claude o cualquier herramienta de IA.",
    color: "from-rose-500 to-rose-600",
  },
  {
    icon: Layers,
    title: "9 Categorías",
    description:
      "Desde Escritura Creativa hasta IA y ML, encuentra prompts organizados por dominio y caso de uso.",
    color: "from-teal-500 to-teal-600",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function FeaturesSection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Todo lo que necesitas para{" "}
              <span className="gradient-text">dominar los prompts</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Un kit de herramientas completo para ingenieros de prompts, escritores y entusiastas de la IA.
            </p>
          </motion.div>
        </div>

        {/* Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="group relative p-6 rounded-2xl border border-border/50 bg-card hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-300"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
