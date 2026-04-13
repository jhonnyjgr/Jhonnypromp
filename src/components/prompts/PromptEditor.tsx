"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useProfile } from "@/context/ProfileContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  Loader2,
  ArrowLeft,
  Globe,
  Lock,
  Save,
  ImageIcon,
  X,
  Eye,
  EyeOff,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import type { PromptCategory } from "@/types";
import { CATEGORIES } from "@/types";
import { findAllEmbeds } from "@/lib/embed-helpers";
import EmbedRenderer from "@/components/ui/embed-renderer";

interface PromptEditorProps {
  promptId?: string | null;
}

export default function PromptEditor({ promptId }: PromptEditorProps) {
  const { profileName, isVip } = useProfile();
  const { navigate } = useNavigation();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PromptCategory>("Escritura Creativa");
  const [isPublic, setIsPublic] = useState(false);
  const [isVipOnly, setIsVipOnly] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string; imageUrl?: string }>({});
  const [showPreview, setShowPreview] = useState(false);

  // Detect embeds in content for live preview
  const contentEmbeds = useMemo(() => {
    if (!showPreview) return [];
    return findAllEmbeds(content);
  }, [content, showPreview]);

  useEffect(() => {
    if (promptId) {
      setLoading(true);
      fetch(`/api/prompts/${promptId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.prompt) {
            setTitle(data.prompt.title);
            setContent(data.prompt.content);
            setCategory(data.prompt.category);
            setIsPublic(data.prompt.isPublic);
            setIsVipOnly(data.prompt.isVipOnly ?? false);
            setImageUrl(data.prompt.imageUrl ?? "");
            if (data.prompt.imageUrl) setImagePreview(data.prompt.imageUrl);
          }
        })
        .catch(() => {
          toast.error("Error al cargar el prompt");
        })
        .finally(() => setLoading(false));
    }
  }, [promptId]);

  const handleImageUrlChange = (url: string) => {
    setImageUrl(url);
    if (url.trim()) {
      setImagePreview(url.trim());
    } else {
      setImagePreview("");
    }
    if (errors.imageUrl) setErrors((p) => ({ ...p, imageUrl: undefined }));
  };

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!title.trim()) newErrors.title = "El titulo es obligatorio";
    else if (title.length > 200)
      newErrors.title = "El titulo debe tener menos de 200 caracteres";
    if (!content.trim()) newErrors.content = "El contenido es obligatorio";
    if (imageUrl.trim() && !/^https?:\/\/.+\..+/.test(imageUrl.trim())) {
      newErrors.imageUrl = "La URL de la imagen debe ser un enlace valido (https://...)";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const url = promptId ? `/api/prompts/${promptId}` : "/api/prompts";
      const method = promptId ? "PUT" : "POST";

      const body: Record<string, unknown> = {
        title: title.trim(),
        content: content.trim(),
        category,
        isPublic: isPublic || isVipOnly,
        isVipOnly,
        imageUrl: imageUrl.trim(),
      };

      // For new prompts, include authorName
      if (!promptId) {
        body.authorName = profileName;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(promptId ? "Prompt actualizado!" : "Prompt creado!");
        navigate("my-prompts");
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al guardar el prompt");
      }
    } catch {
      toast.error("Error de red. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("my-prompts")}
            className="rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {promptId ? "Editar Prompt" : "Nuevo Prompt"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {promptId
                ? "Actualiza los detalles de tu prompt"
                : "Crea un nuevo prompt para tu coleccion"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="border-border/50 shadow-lg">
            <CardContent className="pt-6 flex flex-col gap-5">
              {/* Title */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Titulo
                </Label>
                <Input
                  id="title"
                  placeholder="Dale a tu prompt un titulo llamativo..."
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title)
                      setErrors((p) => ({ ...p, title: undefined }));
                  }}
                  className={`text-base ${errors.title ? "border-destructive" : ""}`}
                  disabled={saving}
                  maxLength={200}
                />
                <div className="flex items-center justify-between">
                  {errors.title ? (
                    <p className="text-xs text-destructive">{errors.title}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Un titulo claro y descriptivo
                    </p>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {title.length}/200
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="content" className="text-sm font-medium">
                    Contenido del Prompt
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className="text-xs text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 transition-colors"
                  >
                    {showPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {showPreview ? "Ocultar vista previa" : "Vista previa"}
                  </button>
                </div>
                <Textarea
                  id="content"
                  placeholder="Escribe tu prompt aqui... Puedes incluir URLs de YouTube, TikTok, Twitter, Instagram u otros enlaces. Los videos se mostraran con vista previa reprodudible dentro del prompt."
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    if (errors.content)
                      setErrors((p) => ({ ...p, content: undefined }));
                  }}
                  className={`min-h-[200px] text-sm leading-relaxed resize-y ${errors.content ? "border-destructive" : ""}`}
                  disabled={saving}
                />
                {errors.content && (
                  <p className="text-xs text-destructive">{errors.content}</p>
                )}

                {/* Live Embed Preview */}
                {showPreview && contentEmbeds.length > 0 && (
                  <div className="mt-3 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/20 p-3">
                    <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mb-3 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      Vista previa de contenido multimedia
                    </p>
                    <div className="flex flex-col gap-3">
                      {contentEmbeds.map((embed) => (
                        <EmbedRenderer key={`${embed.type}-${embed.id}`} embed={embed} compact />
                      ))}
                    </div>
                  </div>
                )}

                {showPreview && !contentEmbeds.length && content.length > 10 && (
                  <div className="mt-3 rounded-xl border border-border/50 bg-muted/30 p-4">
                    <p className="text-xs text-muted-foreground text-center">
                      Pega un enlace de YouTube, TikTok, Twitter o Instagram en el contenido para ver la vista previa aqui.
                    </p>
                  </div>
                )}
              </div>

              {/* Image URL */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="imageUrl" className="text-sm font-medium flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  URL de Imagen (opcional)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="imageUrl"
                    type="url"
                    placeholder="https://ejemplo.com/imagen.png"
                    value={imageUrl}
                    onChange={(e) => handleImageUrlChange(e.target.value)}
                    className={`text-sm flex-1 ${errors.imageUrl ? "border-destructive" : ""}`}
                    disabled={saving}
                  />
                  {imageUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => { setImageUrl(""); setImagePreview(""); }}
                      className="shrink-0 h-10 w-10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                {errors.imageUrl && (
                  <p className="text-xs text-destructive">{errors.imageUrl}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Agrega una imagen relacionada con tu prompt. Se mostrara en la tarjeta del prompt.
                </p>

                {/* Image Preview */}
                {imagePreview && (
                  <div className="mt-2 rounded-xl overflow-hidden border border-border/50 bg-muted/30 relative group">
                    <img
                      src={imagePreview}
                      alt="Vista previa"
                      className="w-full h-48 object-cover"
                      onError={() => setImagePreview("")}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  </div>
                )}
              </div>

              {/* Category */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium">Categoria</Label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as PromptCategory)}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.emoji} {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Public toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border/50">
                <div className="flex items-center gap-3">
                  {isPublic ? (
                    <Globe className="w-5 h-5 text-violet-500" />
                  ) : (
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  )}
                  <div>
                    <p className="text-sm font-medium">
                      {isPublic ? "Publicar en la Comunidad" : "Prompt Privado"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isPublic
                        ? "Este prompt sera visible para todos en el feed de la comunidad"
                        : "Solo tu puedes ver este prompt"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={isPublic || isVipOnly}
                  onCheckedChange={(checked) => {
                    setIsPublic(checked);
                    if (!checked) setIsVipOnly(false);
                  }}
                  disabled={saving || isVipOnly}
                />
              </div>

              {/* VIP-only toggle (only for VIP users) */}
              {isVip && isPublic && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-amber-400/5 border border-amber-500/25">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                      <Crown className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold flex items-center gap-1.5">
                        Publicar en Zona VIP Premium
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Solo los usuarios VIP podran ver y copiar este prompt en la zona exclusiva
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={isVipOnly}
                    onCheckedChange={setIsVipOnly}
                    disabled={saving}
                  />
                </div>
              )}
            </CardContent>

            <CardFooter className="flex gap-3 px-6 pb-6">
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white shadow-md"
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {promptId ? "Actualizar Prompt" : "Crear Prompt"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("my-prompts")}
                disabled={saving}
              >
                Cancelar
              </Button>
            </CardFooter>
          </Card>
        </form>
      </motion.div>
    </div>
  );
}
