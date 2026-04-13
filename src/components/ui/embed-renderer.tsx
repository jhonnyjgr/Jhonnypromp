"use client";

import React, { useState } from "react";
import {
  ExternalLink,
  Play,
  X,
  Maximize2,
} from "lucide-react";
import type { EmbedInfo } from "@/lib/embed-helpers";

interface EmbedRendererProps {
  embed: EmbedInfo;
  compact?: boolean;
}

/** Renders an embedded video/social media post based on its type */
export default function EmbedRenderer({ embed, compact = false }: EmbedRendererProps) {
  const [expanded, setExpanded] = useState(false);

  if (embed.type === "youtube") {
    return (
      <div className="my-3">
        {!expanded && !compact ? (
          <YouTubeThumbnail embed={embed} onPlay={() => setExpanded(true)} />
        ) : (
          <div className="relative w-full rounded-xl overflow-hidden border border-border/50 bg-black">
            <iframe
              src={`${embed.embedUrl}?autoplay=0&rel=0`}
              className="w-full aspect-video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              title="Video de YouTube"
            />
            {!compact && (
              <button
                onClick={() => setExpanded(false)}
                className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        <a
          href={embed.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-muted-foreground hover:text-violet-500 flex items-center gap-1 mt-1.5 ml-1 transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          Abrir en YouTube
        </a>
      </div>
    );
  }

  if (embed.type === "tiktok") {
    return (
      <div className="my-3">
        <div className="relative w-full rounded-xl overflow-hidden border border-border/50">
          <iframe
            src={embed.embedUrl}
            className="w-full"
            style={{ height: expanded ? "700px" : "500px" }}
            allowFullScreen
            allow="encrypted-media"
            title="Video de TikTok"
          />
        </div>
        <div className="flex items-center gap-2 mt-1.5 ml-1">
          <a
            href={embed.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-muted-foreground hover:text-violet-500 flex items-center gap-1 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Abrir en TikTok
          </a>
        </div>
      </div>
    );
  }

  if (embed.type === "twitter") {
    return (
      <div className="my-3">
        <div className="relative w-full rounded-xl overflow-hidden border border-border/50 bg-black/5">
          <iframe
            src={embed.embedUrl}
            className="w-full"
            style={{ height: expanded ? "400px" : "280px" }}
            allowFullScreen
            title="Post de X / Twitter"
          />
        </div>
        <div className="flex items-center gap-2 mt-1.5 ml-1">
          <a
            href={embed.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-muted-foreground hover:text-violet-500 flex items-center gap-1 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Abrir en X / Twitter
          </a>
        </div>
      </div>
    );
  }

  if (embed.type === "instagram") {
    return (
      <div className="my-3">
        <div className="relative w-full rounded-xl overflow-hidden border border-border/50">
          <iframe
            src={embed.embedUrl}
            className="w-full"
            style={{ height: expanded ? "600px" : "480px" }}
            allowFullScreen
            allow="encrypted-media"
            title="Post de Instagram"
          />
        </div>
        <div className="flex items-center gap-2 mt-1.5 ml-1">
          <a
            href={embed.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-muted-foreground hover:text-violet-500 flex items-center gap-1 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Abrir en Instagram
          </a>
        </div>
      </div>
    );
  }

  return null;
}

/** YouTube thumbnail with play button overlay */
function YouTubeThumbnail({ embed, onPlay }: { embed: EmbedInfo; onPlay: () => void }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    // Fallback if thumbnail fails to load — show embed directly
    return (
      <div className="relative w-full rounded-xl overflow-hidden border border-border/50 bg-black">
        <iframe
          src={`${embed.embedUrl}?autoplay=0&rel=0`}
          className="w-full aspect-video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Video de YouTube"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPlay}
      className="relative w-full rounded-xl overflow-hidden border border-border/50 group cursor-pointer block"
    >
      <img
        src={`https://img.youtube.com/vi/${embed.id}/mqdefault.jpg`}
        alt="Vista previa del video"
        className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-300"
        onError={() => setImgError(true)}
      />
      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
        <div className="w-14 h-14 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center shadow-lg transition-colors group-hover:scale-110 transform duration-200">
          <Play className="w-6 h-6 text-white ml-1" fill="white" />
        </div>
      </div>
      <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 rounded text-white text-[10px] flex items-center gap-1">
        <Maximize2 className="w-3 h-3" />
        YouTube
      </div>
    </button>
  );
}
