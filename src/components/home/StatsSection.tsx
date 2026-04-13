"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, FileText, Globe, Copy } from "lucide-react";

interface Stats {
  totalUsers: number;
  totalPrompts: number;
  communityPrompts: number;
  totalCopies: number;
}

export default function StatsSection() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => setStats(data.stats))
      .catch(() => {});
  }, []);

  const statItems = [
    {
      label: "Usuarios Activos",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      suffix: "+",
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-100 dark:bg-violet-950/50",
    },
    {
      label: "Total de Prompts",
      value: stats?.totalPrompts ?? 0,
      icon: FileText,
      suffix: "+",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-950/50",
    },
    {
      label: "Prompts Comunitarios",
      value: stats?.communityPrompts ?? 0,
      icon: Globe,
      suffix: "+",
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-100 dark:bg-emerald-950/50",
    },
    {
      label: "Veces Copiados",
      value: stats?.totalCopies ?? 0,
      icon: Copy,
      suffix: "+",
      color: "text-rose-600 dark:text-rose-400",
      bg: "bg-rose-100 dark:bg-rose-950/50",
    },
  ];

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-br from-violet-600 via-violet-700 to-violet-800 p-8 sm:p-12 shadow-xl shadow-violet-500/10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Creciendo Cada Día
            </h2>
            <p className="text-violet-200 text-sm sm:text-base">
              Únete a nuestra comunidad de entusiastas de los prompts
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {statItems.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="text-center p-4 rounded-xl bg-white/10 backdrop-blur-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-white mb-1">
                    {stat.value.toLocaleString()}
                    {stat.suffix}
                  </p>
                  <p className="text-violet-200 text-xs sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
