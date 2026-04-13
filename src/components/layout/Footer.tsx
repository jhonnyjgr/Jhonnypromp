"use client";

import React from "react";
import { Sparkles, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Marca */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-amber-500 flex items-center justify-center">
                <span className="text-white font-black text-xs">365</span>
              </div>
              <span className="font-bold gradient-text">Jhonny Prompt 365</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tu compañero todo el año para crear, guardar y compartir
              prompts poderosos con el mundo. Sin registros ni contraseñas.
            </p>
          </div>

          {/* Enlaces rápidos */}
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold text-foreground">Producto</h4>
            <p className="text-sm text-muted-foreground">
              Biblioteca personal de prompts con organización inteligente
            </p>
            <p className="text-sm text-muted-foreground">
              Feed de comunidad con prompts en tendencia
            </p>
            <p className="text-sm text-muted-foreground">
              Navegación por categorías y búsqueda
            </p>
          </div>

          {/* Info */}
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold text-foreground">Acerca de</h4>
            <p className="text-sm text-muted-foreground">
              Construido para creadores de prompts, entusiastas de IA y
              profesionales creativos.
            </p>
            <p className="text-sm text-muted-foreground">
              Guarda tus mejores prompts. Descubre nuevos. Crea todos los días.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Jhonny Prompt 365. Todos los derechos reservados.
          </p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            Hecho con{" "}
            <Heart className="w-3 h-3 text-red-500 fill-red-500" /> y{" "}
            <Sparkles className="w-3 h-3 text-amber-500" />
          </p>
        </div>
      </div>
    </footer>
  );
}
