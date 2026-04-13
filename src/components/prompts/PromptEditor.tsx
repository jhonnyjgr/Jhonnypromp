"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Loader2,
  ArrowLeft,
  Globe,
  Lock,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { Prompt, PromptCategory } from "@/types";
import { CATEGORIES } from "@/types";

interface PromptEditorProps {
  promptId?: string | null;
}

export default function PromptEditor({ promptId }: PromptEditorProps) {
  const { user } = useAuth();
  const { navigate } = useNavigation();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PromptCategory>("Creative Writing");
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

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
          }
        })
        .catch(() => {
          toast.error("Failed to load prompt");
        })
        .finally(() => setLoading(false));
    }
  }, [promptId]);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!title.trim()) newErrors.title = "Title is required";
    else if (title.length > 200)
      newErrors.title = "Title must be under 200 characters";
    if (!content.trim()) newErrors.content = "Content is required";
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

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          category,
          isPublic,
        }),
      });

      if (res.ok) {
        toast.success(promptId ? "Prompt updated!" : "Prompt created!");
        navigate("my-prompts");
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Failed to save prompt");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <p className="text-muted-foreground">
          Please log in to manage prompts.
        </p>
      </div>
    );
  }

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
              {promptId ? "Edit Prompt" : "New Prompt"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {promptId
                ? "Update your prompt details"
                : "Create a new prompt for your collection"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="border-border/50 shadow-lg">
            <CardContent className="pt-6 flex flex-col gap-5">
              {/* Title */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Title
                </Label>
                <Input
                  id="title"
                  placeholder="Give your prompt a catchy title..."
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
                      A clear, descriptive title
                    </p>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {title.length}/200
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="content" className="text-sm font-medium">
                  Prompt Content
                </Label>
                <Textarea
                  id="content"
                  placeholder="Write your prompt here... Be as detailed as possible for best AI results."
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
              </div>

              {/* Category */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium">Category</Label>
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
                      {isPublic ? "Public Prompt" : "Private Prompt"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isPublic
                        ? "This prompt will be visible in the community feed"
                        : "Only you can see this prompt"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                  disabled={saving}
                />
              </div>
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
                {promptId ? "Update Prompt" : "Create Prompt"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("my-prompts")}
                disabled={saving}
              >
                Cancel
              </Button>
            </CardFooter>
          </Card>
        </form>
      </motion.div>
    </div>
  );
}
