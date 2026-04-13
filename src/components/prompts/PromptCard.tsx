"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Copy,
  MoreVertical,
  Pencil,
  Trash2,
  Globe,
  Lock,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import type { Prompt, PromptWithAuthor } from "@/types";
import { getCategoryEmoji } from "@/types";

interface PromptCardProps {
  prompt: Prompt & { authorUsername?: string };
  isOwner?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  showAuthor?: boolean;
}

export default function PromptCard({
  prompt,
  isOwner = false,
  onEdit,
  onDelete,
  showAuthor = false,
}: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCopy = async () => {
    try {
      await fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" });
      await navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      toast.success("¡Prompt copiado al portapapeles!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Error al copiar el prompt");
    }
  };

  const handleDelete = () => {
    onDelete?.(prompt.id);
    setDeleteOpen(false);
  };

  const isLongContent = prompt.content.length > 200;

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="h-full hover:shadow-lg hover:shadow-violet-500/5 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-semibold line-clamp-1 flex-1">
                {prompt.title}
              </CardTitle>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge variant="secondary" className="text-xs">
                  {getCategoryEmoji(prompt.category)} {prompt.category}
                </Badge>
                {prompt.isPublic ? (
                  <Globe className="w-3.5 h-3.5 text-violet-500" />
                ) : isOwner ? (
                  <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                ) : null}

                {isOwner && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit?.(prompt.id)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => setDeleteOpen(true)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="relative">
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {expanded ? prompt.content : prompt.content.slice(0, 200)}
                {!expanded && isLongContent && "..."}
              </p>
              {isLongContent && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1"
                >
                  {expanded ? "Ver menos" : "Ver más"}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div className="flex items-center gap-2">
                {showAuthor && prompt.authorUsername && (
                  <span className="text-xs text-muted-foreground">
                    @{prompt.authorUsername}
                  </span>
                )}
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Copy className="w-3 h-3" />
                  {prompt.copyCount}
                </span>
              </div>
              <Button
                size="sm"
                variant={copied ? "default" : "ghost"}
                onClick={handleCopy}
                className={`h-8 px-3 text-xs transition-all ${
                  copied
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                    : "text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    ¡Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copiar
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Prompt</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas eliminar &quot;{prompt.title}&quot;? Esta acción
              no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
