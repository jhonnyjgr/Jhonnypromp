/**
 * Shared utility for detecting and extracting embed information from URLs
 * Supports: YouTube, TikTok, Twitter/X, Instagram
 */

export interface EmbedInfo {
  type: "youtube" | "tiktok" | "twitter" | "instagram";
  url: string;
  embedUrl: string;
  id: string;
}

/** Extract YouTube video ID from various URL formats */
function extractYoutubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

/** Extract TikTok video ID */
function extractTiktokId(url: string): string | null {
  const m = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  return m ? m[1] : null;
}

/** Extract Twitter/X post ID */
function extractTwitterId(url: string): string | null {
  const m = url.match(/(?:twitter\.com|x\.com)\/[^/]+\/status\/(\d+)/);
  return m ? m[1] : null;
}

/** Extract Instagram post/reel ID */
function extractInstagramId(url: string): string | null {
  const m = url.match(/instagram\.com\/(?:p|reel)\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

/** Try to extract embed info from a URL string */
export function extractEmbed(url: string): EmbedInfo | null {
  // YouTube
  const ytId = extractYoutubeId(url);
  if (ytId) {
    return {
      type: "youtube",
      url,
      embedUrl: `https://www.youtube.com/embed/${ytId}`,
      id: ytId,
    };
  }

  // TikTok
  const ttId = extractTiktokId(url);
  if (ttId) {
    return {
      type: "tiktok",
      url,
      embedUrl: `https://www.tiktok.com/embed/v2/${ttId}`,
      id: ttId,
    };
  }

  // Twitter / X
  const twId = extractTwitterId(url);
  if (twId) {
    return {
      type: "twitter",
      url,
      embedUrl: `https://platform.twitter.com/embed/Tweet.html?id=${twId}&theme=dark`,
      id: twId,
    };
  }

  // Instagram
  const igId = extractInstagramId(url);
  if (igId) {
    return {
      type: "instagram",
      url,
      embedUrl: `https://www.instagram.com/p/${igId}/embed`,
      id: igId,
    };
  }

  return null;
}

/** Extract all URLs from a text string */
export function extractUrls(text: string): string[] {
  const regex = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+)/g;
  return text.match(regex) ?? [];
}

/** Find the first embeddable URL in text */
export function findFirstEmbed(text: string): EmbedInfo | null {
  const urls = extractUrls(text);
  for (const url of urls) {
    const embed = extractEmbed(url);
    if (embed) return embed;
  }
  return null;
}

/** Find all embeddable URLs in text (deduplicated) */
export function findAllEmbeds(text: string): EmbedInfo[] {
  const urls = extractUrls(text);
  const seen = new Set<string>();
  const results: EmbedInfo[] = [];
  for (const url of urls) {
    if (seen.has(url)) continue;
    seen.add(url);
    const embed = extractEmbed(url);
    if (embed) results.push(embed);
  }
  return results;
}

/** Check if text contains any embeddable content */
export function hasEmbeddableContent(text: string): boolean {
  return findFirstEmbed(text) !== null;
}
