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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
  ExternalLink,
  ImageIcon,
  Play,
  Share2,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import type { Prompt } from "@/types";
import { getCategoryEmoji } from "@/types";
import { findAllEmbeds } from "@/lib/embed-helpers";
import EmbedRenderer from "@/components/ui/embed-renderer";

interface PromptCardProps {
  prompt: Prompt & { authorUsername?: string };
  isOwner?: boolean;
  isVipUser?: boolean;
  authorIsVip?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onShareToCommunity?: (id: string) => void;
  onUnshare?: (id: string) => void;
  showAuthor?: boolean;
}

/** Check if a URL points to an image */
function isImageUrl(url: string): boolean {
  return /\.(jpg|jpeg|png|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(url);
}

/** Split text into text segments and URL segments */
function splitTextWithUrls(text: string): string[] {
  const regex = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+)/g;
  const parts = text.split(regex);
  return parts;
}

/** Check if text contains image URLs */
function textContainsImages(text: string): boolean {
  const regex = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+)/g;
  const matches = text.match(regex);
  if (!matches) return false;
  return matches.some((url) => /\.(jpg|jpeg|png|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(url));
}

/** Check if a string is a URL */
function isUrlString(part: string): boolean {
  return /^https?:\/\//.test(part);
}

/** Render content with clickable links and inline images */
function RichContent({ text, expanded, isExpanded }: { text: string; expanded: boolean; isExpanded: boolean }) {
  const displayText = expanded ? text : text.slice(0, 200);
  const isLong = text.length > 200;

  const parts = splitTextWithUrls(displayText);

  return (
    <p className="text-sm text-muted-foreground leading-relaxed">
      {parts.map((part, i) => {
        if (isUrlString(part)) {
          if (isImageUrl(part)) {
            return (
              <span key={i} className="inline-block mt-2">
                <a href={part} target="_blank" rel="noopener noreferrer" className="block">
                  <img
                    src={part}
                    alt="Imagen del prompt"
                    className="max-w-full h-40 object-cover rounded-lg border border-border/50 hover:opacity-90 transition-opacity"
                    loading="lazy"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                </a>
              </span>
            );
          }
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-600 dark:text-violet-400 hover:underline inline-flex items-center gap-1 break-all"
            >
              {part.length > 40 ? part.slice(0, 40) + "..." : part}
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
      {!isExpanded && isLong && "..."}
    </p>
  );
}

export default function PromptCard({
  prompt,
  isOwner = false,
  isVipUser = false,
  authorIsVip = false,
  onEdit,
  onDelete,
  onShareToCommunity,
  onUnshare,
  showAuthor = false,
}: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sharing, setSharing] = useState(false);

  const handleCopy = async () => {
    try {
      await fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" });
      await navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      toast.success("Prompt copiado al portapapeles!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Error al copiar el prompt");
    }
  };

  const handleDelete = () => {
    onDelete?.(prompt.id);
    setDeleteOpen(false);
  };

  const handleShare = () => {
    setSharing(true);
    setShareOpen(false);
    onShareToCommunity?.(prompt.id);
    setTimeout(() => setSharing(false), 1500);
  };

  const handleUnshare = () => {
    setSharing(true);
    onUnshare?.(prompt.id);
    setTimeout(() => setSharing(false), 1500);
  };

  const shareText = `${prompt.title}\n\n${prompt.content.slice(0, 300)}${prompt.content.length > 300 ? "..." : ""}\n\n-- Compartido desde Jhonny Prompt 365`;

  const shareOnWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const shareOnFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== "undefined" ? window.location.origin : "")}&quote=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const shareOnTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const shareOnTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.origin : "")}&text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const copyShareLink = () => {
    const link = `${typeof window !== "undefined" ? window.location.origin : ""}`;
    navigator.clipboard.writeText(link);
    toast.success("Enlace copiado al portapapeles!");
  };

  const isLongContent = prompt.content.length > 200;
  const hasImage = !!(prompt.imageUrl && prompt.imageUrl.trim());
  const contentHasImages = textContainsImages(prompt.content);
  const contentEmbeds = findAllEmbeds(prompt.content);

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="h-full hover:shadow-lg hover:shadow-violet-500/5 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group overflow-hidden">
          {/* Cover Image */}
          {hasImage && (
            <div className="relative w-full h-48 overflow-hidden">
              <img
                src={prompt.imageUrl}
                alt={prompt.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              <Badge className="absolute top-3 left-3 text-xs bg-background/90 backdrop-blur-sm text-foreground border-border/50">
                {getCategoryEmoji(prompt.category)} {prompt.category}
              </Badge>
              {prompt.isPublic ? (
                <Globe className="absolute top-3 right-3 w-4 h-4 text-white drop-shadow" />
              ) : isOwner ? (
                <Lock className="absolute top-3 right-3 w-4 h-4 text-white/80 drop-shadow" />
              ) : null}
            </div>
          )}

          <CardHeader className={hasImage ? "pb-2 pt-3" : "pb-3"}>
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-semibold line-clamp-1 flex-1">
                {prompt.title}
              </CardTitle>
              {!hasImage && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant="secondary" className="text-xs">
                    {getCategoryEmoji(prompt.category)} {prompt.category}
                  </Badge>
                  {prompt.isPublic ? (
                    <Globe className="w-3.5 h-3.5 text-violet-500" />
                  ) : isOwner ? (
                    <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                  ) : null}
                </div>
              )}

              {(isOwner || (isVipUser && prompt.isPublic)) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {isOwner && (
                      <DropdownMenuItem onClick={() => onEdit?.(prompt.id)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                    )}
                    {isVipUser && !isOwner && prompt.isPublic && (
                      <DropdownMenuItem onClick={() => onEdit?.(prompt.id)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Editar prompt
                      </DropdownMenuItem>
                    )}
                    {isOwner && !prompt.isPublic && (
                      <DropdownMenuItem onClick={() => setShareOpen(true)} className="text-violet-600 dark:text-violet-400">
                        <Share2 className="w-4 h-4 mr-2" />
                        Compartir a la Comunidad
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="text-emerald-600 dark:text-emerald-400">
                        <Share2 className="w-4 h-4 mr-2" />
                        Compartir en Redes
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                        <DropdownMenuItem onClick={shareOnWhatsApp}>
                          WhatsApp
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={shareOnFacebook}>
                          Facebook
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={shareOnTwitter}>
                          Twitter / X
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={shareOnTelegram}>
                          Telegram
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={copyShareLink}>
                          Copiar enlace
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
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
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="relative">
              <RichContent text={prompt.content} expanded={expanded} isExpanded={expanded} />
              {isLongContent && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1"
                >
                  {expanded ? "Ver menos" : "Ver mas"}
                </button>
              )}
            </div>

            {/* Embedded videos from content URLs */}
            {contentEmbeds.length > 0 && (
              <div className="flex flex-col gap-2">
                {contentEmbeds.map((embed, i) => (
                  <EmbedRenderer key={`${embed.type}-${embed.id}`} embed={embed} />
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div className="flex items-center gap-2">
                {showAuthor && prompt.authorUsername && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    @{prompt.authorUsername}
                    {authorIsVip && (
                      <Crown className="w-3 h-3 text-amber-500" />
                    )}
                  </span>
                )}
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Copy className="w-3 h-3" />
                  {prompt.copyCount}
                </span>
                {(hasImage || contentHasImages) && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                  </span>
                )}
                {contentEmbeds.length > 0 && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Play className="w-3 h-3" />
                    {contentEmbeds.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {/* Share to community button (only for owner on private prompts) */}
                {isOwner && !prompt.isPublic && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShareOpen(true)}
                    disabled={sharing}
                    className="h-8 px-2.5 text-xs text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-all"
                  >
                    {sharing ? (
                      <Check className="w-3 h-3 mr-1" />
                    ) : (
                      <Share2 className="w-3 h-3 mr-1" />
                    )}
                    {sharing ? "Compartido!" : "Compartir"}
                  </Button>
                )}

                {/* Unshare button (for owner on public prompts) */}
                {isOwner && prompt.isPublic && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleUnshare}
                    disabled={sharing}
                    className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground transition-all"
                  >
                    <Globe className="w-3 h-3 mr-1" />
                    {sharing ? "Actualizando..." : "Publico"}
                  </Button>
                )}

                {/* Social share button for public prompts (all users) */}
                {prompt.isPublic && !isOwner && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 px-2.5 text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-all"
                      >
                        <Share2 className="w-3 h-3 mr-1" />
                        Compartir
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={shareOnWhatsApp}>
                        WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={shareOnFacebook}>
                        Facebook
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={shareOnTwitter}>
                        Twitter / X
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={shareOnTelegram}>
                        Telegram
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={copyShareLink}>
                        Copiar enlace
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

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
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1" />
                      Copiar
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Delete confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Prompt</AlertDialogTitle>
            <AlertDialogDescription>
              Estas seguro de que deseas eliminar &quot;{prompt.title}&quot;? Esta accion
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

      {/* Share to community confirmation */}
      <AlertDialog open={shareOpen} onOpenChange={setShareOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-violet-500" />
              Compartir a la Comunidad
            </AlertDialogTitle>
            <AlertDialogDescription>
              Quieres que &quot;{prompt.title}&quot; sea visible para todos en el feed de la comunidad?
              Cualquier persona podra copiar y usar tu prompt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleShare}
              className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white"
            >
              <Globe className="w-4 h-4 mr-2" />
              Si, Compartir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
