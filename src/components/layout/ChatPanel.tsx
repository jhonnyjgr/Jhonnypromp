"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useProfile } from "@/context/ProfileContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  MessageSquare,
  Send,
  Search,
  ArrowLeft,
  Loader2,
  Circle,
  ExternalLink,
  Crown,
  Trash2,
  Pencil,
  Check,
  X,
} from "lucide-react";

interface Conversation {
  partner: string;
  lastMessage: {
    id: string;
    fromUser: string;
    content: string;
    createdAt: string;
  };
  unreadCount: number;
}

interface ChatMessage {
  id: string;
  fromUser: string;
  toUser: string;
  content: string;
  read: boolean;
  createdAt: string;
  editedAt?: string;
}

interface UserInfo {
  username: string;
  displayName: string;
  profilePhotoUrl: string;
  isVip: boolean;
}

/* ── YouTube helpers ── */

function extractYoutubeId(text: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1];
  }
  return null;
}

function isYoutubeLink(text: string): boolean {
  return extractYoutubeId(text) !== null;
}

function isUrl(text: string): boolean {
  return /^https?:\/\/.+\..+/.test(text);
}

function splitTextWithLinks(text: string): string[] {
  return text.split(/(https?:\/\/[^\s<>"{}|\\^`\[\]]+)/g);
}

/* ── Rich message content renderer ── */

function MessageContent({ text, isMine }: { text: string; isMine: boolean }) {
  // If entire message is a YouTube URL, show embed
  const ytId = extractYoutubeId(text);
  if (ytId && text.trim().startsWith("http")) {
    return (
      <div className="flex flex-col gap-2">
        <a
          href={text}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs underline flex items-center gap-1 opacity-80 hover:opacity-100"
        >
          <ExternalLink className="w-3 h-3" />
          YouTube
        </a>
        <div className="relative w-full rounded-lg overflow-hidden">
          <iframe
            src={`https://www.youtube.com/embed/${ytId}`}
            className="w-full aspect-video rounded-lg"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Video de YouTube"
          />
        </div>
      </div>
    );
  }

  // Check if message contains a YouTube URL among other text
  const fullTextYtId = extractYoutubeId(text);
  if (fullTextYtId && !text.trim().startsWith("http")) {
    const parts = text.split(/(https?:\/\/[^\s<>"{}|\\^`\[\]]+)/g);
    return (
      <div className="flex flex-col gap-2">
        {parts.map((part, i) => {
          if (isYoutubeLink(part)) {
            const id = extractYoutubeId(part)!;
            return (
              <div key={i} className="relative w-full rounded-lg overflow-hidden">
                <iframe
                  src={`https://www.youtube.com/embed/${id}`}
                  className="w-full aspect-video rounded-lg"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Video de YouTube"
                />
              </div>
            );
          }
          if (isUrl(part)) {
            return (
              <a
                key={i}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline text-xs break-all hover:opacity-80"
              >
                {part.length > 50 ? part.slice(0, 50) + "..." : part}
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </div>
    );
  }

  // Regular text with clickable links
  const parts = splitTextWithLinks(text);
  return (
    <p className="break-words">
      {parts.map((part, i) => {
        if (isUrl(part)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="underline inline-flex items-center gap-1 break-all hover:opacity-80"
            >
              {part.length > 50 ? part.slice(0, 50) + "..." : part}
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </p>
  );
}

/* ── Context Menu for long press ── */

interface ContextMenuState {
  messageId: string;
  messageContent: string;
  isMine: boolean;
  x: number;
  y: number;
}

function MessageContextMenu({
  menu,
  onClose,
  onEdit,
  onDelete,
}: {
  menu: ContextMenuState;
  onClose: () => void;
  onEdit: (messageId: string, content: string) => void;
  onDelete: (messageId: string) => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleScroll() {
      onClose();
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [onClose]);

  // Adjust position to stay within viewport
  const menuStyle: React.CSSProperties = {
    position: "fixed",
    zIndex: 9999,
    left: menu.x,
    top: menu.y,
  };

  return (
    <div
      ref={menuRef}
      className="bg-popover border border-border rounded-xl shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
      style={menuStyle}
    >
      {menu.isMine && (
        <>
          <button
            onClick={() => {
              onEdit(menu.messageId, menu.messageContent);
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-accent transition-colors text-left"
          >
            <Pencil className="w-4 h-4 text-muted-foreground" />
            Editar mensaje
          </button>
          <button
            onClick={() => {
              onDelete(menu.messageId);
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-accent transition-colors text-left text-red-500"
          >
            <Trash2 className="w-4 h-4" />
            Eliminar mensaje
          </button>
        </>
      )}
    </div>
  );
}

export default function ChatPanel() {
  const { profileName, profilePhotoUrl } = useProfile();
  const [open, setOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [allUsers, setAllUsers] = useState<UserInfo[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingConv, setLoadingConv] = useState(false);
  const [initialLoadMsg, setInitialLoadMsg] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [totalUnread, setTotalUnread] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const knownMsgIdsRef = useRef<Set<string>>(new Set());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);

  // Long-press & context menu state
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const longPressTriggeredRef = useRef(false);

  // Edit state
  const [editingMessage, setEditingMessage] = useState<{
    id: string;
    content: string;
  } | null>(null);
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const isNearBottom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }, []);

  const scrollToBottom = useCallback(() => {
    if (isNearBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const fetchConversations = useCallback(async () => {
    if (!profileName) return;
    try {
      const res = await fetch(
        `/api/messages?action=conversations&username=${encodeURIComponent(profileName)}`
      );
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations);
        const total = data.conversations.reduce(
          (sum: number, c: Conversation) => sum + c.unreadCount,
          0
        );
        setTotalUnread(total);
      }
    } catch {
      // silently fail
    }
  }, [profileName]);

  const fetchAllUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/users");
      if (res.ok) {
        const data = await res.json();
        setAllUsers(
          data.users.filter(
            (u: UserInfo) => u.username !== profileName?.toLowerCase()
          )
        );
      }
    } catch {
      // silently fail
    }
  }, [profileName]);

  // Initial fetch with loading state
  const fetchMessagesInitial = useCallback(async (partner: string) => {
    if (!profileName) return;
    setInitialLoadMsg(true);
    try {
      const res = await fetch(
        `/api/messages?action=messages&username=${encodeURIComponent(profileName)}&partner=${encodeURIComponent(partner)}`
      );
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
        knownMsgIdsRef.current = new Set(data.messages.map((m: ChatMessage) => m.id));
      }
    } catch {
      // silently fail
    } finally {
      setInitialLoadMsg(false);
    }
  }, [profileName]);

  // Silent poll that only appends NEW messages
  const fetchMessagesPoll = useCallback(async (partner: string) => {
    if (!profileName) return;
    try {
      const res = await fetch(
        `/api/messages?action=messages&username=${encodeURIComponent(profileName)}&partner=${encodeURIComponent(partner)}`
      );
      if (res.ok) {
        const data: { messages: ChatMessage[] } = await res.json();
        const known = knownMsgIdsRef.current;
        const hasNew = data.messages.some((m) => !known.has(m.id));
        if (hasNew) {
          setMessages(data.messages);
          knownMsgIdsRef.current = new Set(data.messages.map((m) => m.id));
        }
      }
    } catch {
      // silently fail
    }
  }, [profileName]);

  const sendMessage = useCallback(async () => {
    if (!profileName || !selectedUser || !newMessage.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromUser: profileName,
          toUser: selectedUser,
          content: newMessage.trim(),
        }),
      });
      if (res.ok) {
        setNewMessage("");
        // Immediately fetch to get the saved message
        await fetchMessagesPoll(selectedUser);
        fetchConversations();
      }
    } catch {
      // silently fail
    } finally {
      setSending(false);
    }
  }, [profileName, selectedUser, newMessage, sending, fetchMessagesPoll, fetchConversations]);

  const deleteMessage = useCallback(async (messageId: string) => {
    if (!profileName) return;
    try {
      const res = await fetch(
        `/api/messages?messageId=${encodeURIComponent(messageId)}&username=${encodeURIComponent(profileName)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
        fetchConversations();
      }
    } catch {
      // silently fail
    }
  }, [profileName, fetchConversations]);

  const saveEditMessage = useCallback(async () => {
    if (!profileName || !editingMessage || !editContent.trim()) return;
    setSavingEdit(true);
    try {
      const res = await fetch("/api/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageId: editingMessage.id,
          username: profileName,
          content: editContent.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) =>
          prev.map((m) => (m.id === data.message.id ? data.message : m))
        );
        setEditingMessage(null);
        setEditContent("");
        fetchConversations();
      }
    } catch {
      // silently fail
    } finally {
      setSavingEdit(false);
    }
  }, [profileName, editingMessage, editContent, fetchConversations]);

  const cancelEdit = useCallback(() => {
    setEditingMessage(null);
    setEditContent("");
  }, []);

  const startEdit = useCallback((messageId: string, content: string) => {
    setEditingMessage({ id: messageId, content });
    setEditContent(content);
  }, []);

  // ── Long press handlers ──

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, msg: ChatMessage) => {
      const isMine = msg.fromUser === profileName?.toLowerCase();
      if (!isMine) return; // Only own messages can be edited/deleted

      longPressTriggeredRef.current = false;

      const startX = e.clientX;
      const startY = e.clientY;

      longPressTimerRef.current = setTimeout(() => {
        longPressTriggeredRef.current = true;
        // Haptic feedback if available
        if (navigator.vibrate) {
          navigator.vibrate(30);
        }
        setContextMenu({
          messageId: msg.id,
          messageContent: msg.content,
          isMine: true,
          x: Math.min(startX, window.innerWidth - 180),
          y: Math.min(startY - 60, window.innerHeight - 100),
        });
      }, 500);
    },
    [profileName]
  );

  const handlePointerUp = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const handlePointerMove = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  const openConversation = useCallback(async (partner: string) => {
    setSelectedUser(partner);
    setMessages([]);
    knownMsgIdsRef.current = new Set();
    setEditingMessage(null);
    setEditContent("");
    await fetchMessagesInitial(partner);
  }, [fetchMessagesInitial]);

  const goBack = useCallback(() => {
    setSelectedUser(null);
    setMessages([]);
    knownMsgIdsRef.current = new Set();
    setEditingMessage(null);
    setEditContent("");
    fetchConversations();
  }, [fetchConversations]);

  // Fetch conversations and users when panel opens
  useEffect(() => {
    if (open && profileName) {
      setLoadingConv(true);
      Promise.all([fetchConversations(), fetchAllUsers()]).finally(() => {
        setLoadingConv(false);
      });
    }
  }, [open, profileName, fetchConversations, fetchAllUsers]);

  // Poll for new messages when panel is open — NO loading spinner, no re-animation
  useEffect(() => {
    if (!open || !profileName) return;
    const id = setInterval(() => {
      if (selectedUser) {
        fetchMessagesPoll(selectedUser);
      } else {
        fetchConversations();
      }
    }, 5000);
    return () => clearInterval(id);
  }, [open, profileName, selectedUser, fetchMessagesPoll, fetchConversations]);

  // Track scroll position
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const handleScroll = () => {
      isNearBottomRef.current = isNearBottom();
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [selectedUser, isNearBottom]);

  // Scroll to bottom when messages change
  useEffect(() => {
    // Use setTimeout to let the DOM render first
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages.length]); // Only trigger on count changes, not every poll

  // Background unread count poll (only when panel is closed)
  useEffect(() => {
    if (!profileName || open) return;
    const bgPoll = setInterval(() => {
      fetch("/api/messages?action=conversations&username=" + encodeURIComponent(profileName))
        .then((r) => r.json())
        .then((data) => {
          const total = data.conversations.reduce(
            (sum: number, c: Conversation) => sum + c.unreadCount,
            0
          );
          setTotalUnread(total);
        })
        .catch(() => {});
    }, 8000);
    return () => clearInterval(bgPoll);
  }, [profileName, open]);

  // Cleanup long press timer on unmount
  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  const isUserVip = (username: string): boolean => {
    const user = allUsers.find((u) => u.username === username);
    return user?.isVip ?? false;
  };

  const getUserPhoto = (username: string): string => {
    const user = allUsers.find((u) => u.username === username);
    return user?.profilePhotoUrl ?? "";
  };

  const filteredUsers = allUsers.filter(
    (u) =>
      !searchQuery ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const existingPartners = new Set(conversations.map((c) => c.partner));
  const newUsers = filteredUsers.filter(
    (u) => !existingPartners.has(u.username)
  );

  const formatTime = (dateStr: string): string => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return "Ahora";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d`;
    return date.toLocaleDateString("es", { day: "numeric", month: "short" });
  };

  if (!profileName) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl hover:bg-accent/50 relative"
          >
            <MessageSquare className="w-4 h-4" />
            {totalUnread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalUnread > 9 ? "9+" : totalUnread}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col">
          <SheetTitle className="sr-only">Chat</SheetTitle>

          {selectedUser ? (
            /* Chat View */
            <div className="flex flex-col h-full">
              {/* Chat Header */}
              <div className="flex items-center gap-3 p-4 border-b border-border/50 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={goBack}
                  className="h-8 w-8 shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-violet-500/30 bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center shrink-0">
                  {getUserPhoto(selectedUser) ? (
                    <img
                      src={getUserPhoto(selectedUser)}
                      alt={selectedUser}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="text-white text-xs font-bold">
                      {selectedUser.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold truncate">
                      {selectedUser}
                    </p>
                    {isUserVip(selectedUser) && (
                      <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Circle className="w-2 h-2 fill-emerald-500 text-emerald-500" />
                    En línea
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto p-4 flex flex-col gap-3"
              >
                {initialLoadMsg ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Envía el primer mensaje
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg) => {
                      const isMine = msg.fromUser === profileName?.toLowerCase();
                      const isEditing = editingMessage?.id === msg.id;

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            onPointerDown={(e) => handlePointerDown(e, msg)}
                            onPointerUp={handlePointerUp}
                            onPointerMove={handlePointerMove}
                            onPointerCancel={handlePointerUp}
                            onContextMenu={(e) => {
                              if (!isMine) return;
                              e.preventDefault();
                              setContextMenu({
                                messageId: msg.id,
                                messageContent: msg.content,
                                isMine: true,
                                x: Math.min(e.clientX, window.innerWidth - 180),
                                y: Math.min(e.clientY - 60, window.innerHeight - 100),
                              });
                            }}
                            className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed transition-all select-none ${
                              isMine
                                ? "bg-violet-600 text-white rounded-br-md"
                                : "bg-muted text-foreground rounded-bl-md"
                            } ${isEditing ? "ring-2 ring-violet-400 ring-offset-2 ring-offset-background" : ""}`}
                            style={{ touchAction: "manipulation" }}
                          >
                            {isEditing ? (
                              /* Edit mode */
                              <div className="flex flex-col gap-2 min-w-[200px]">
                                <input
                                  type="text"
                                  value={editContent}
                                  onChange={(e) => setEditContent(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                      e.preventDefault();
                                      saveEditMessage();
                                    }
                                    if (e.key === "Escape") {
                                      cancelEdit();
                                    }
                                  }}
                                  className="bg-white/20 text-white placeholder-white/60 rounded-lg px-2.5 py-1.5 text-sm outline-none focus:ring-1 focus:ring-white/40"
                                  placeholder="Editar mensaje..."
                                  maxLength={2000}
                                  autoFocus
                                  disabled={savingEdit}
                                />
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={cancelEdit}
                                    disabled={savingEdit}
                                    className="p-1 rounded-md hover:bg-white/10 transition-colors"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={saveEditMessage}
                                    disabled={savingEdit || !editContent.trim()}
                                    className="p-1 rounded-md hover:bg-white/10 transition-colors disabled:opacity-40"
                                  >
                                    {savingEdit ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Check className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <MessageContent text={msg.content} isMine={isMine} />
                                <p
                                  className={`text-[10px] mt-1 ${
                                    isMine
                                      ? "text-white/70"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {msg.editedAt ? "Editado · " : ""}
                                  {formatTime(msg.createdAt)}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Message Input */}
              <div className="p-3 border-t border-border/50 shrink-0">
                {editingMessage ? (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
                    <Pencil className="w-3.5 h-3.5" />
                    Editando mensaje...
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage();
                    }}
                    className="flex gap-2"
                  >
                    <Input
                      placeholder="Escribe un mensaje o pega un enlace..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className="flex-1 rounded-full"
                      disabled={sending}
                      maxLength={2000}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      disabled={!newMessage.trim() || sending}
                      className="rounded-full bg-violet-600 hover:bg-violet-700 text-white shrink-0"
                    >
                      {sending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            /* Conversation List */
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-4 border-b border-border/50 shrink-0">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-violet-500" />
                  Mensajes
                </h2>
                <div className="relative mt-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Filtrar usuarios..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 text-sm rounded-full"
                  />
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto">
                {loadingConv ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
                  </div>
                ) : conversations.length === 0 && newUsers.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      No hay usuarios registrados aún
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Cuando haya más usuarios, podrás chatear con ellos
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Existing conversations */}
                    {conversations.length > 0 && (
                      <>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 pt-3 pb-1">
                          Recientes
                        </p>
                        {conversations.map((conv) => (
                          <button
                            key={conv.partner}
                            onClick={() => openConversation(conv.partner)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left"
                          >
                            <div className="relative shrink-0">
                              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-violet-500/30 bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center">
                                {getUserPhoto(conv.partner) ? (
                                  <img
                                    src={getUserPhoto(conv.partner)}
                                    alt={conv.partner}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <span className="text-white text-sm font-bold">
                                    {conv.partner.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              {conv.unreadCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                  {conv.unreadCount}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold truncate">
                                  {conv.partner}
                                </p>
                                <span className="text-[10px] text-muted-foreground shrink-0">
                                  {formatTime(conv.lastMessage.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground truncate">
                                {conv.lastMessage.fromUser === profileName?.toLowerCase()
                                  ? `Tú: ${conv.lastMessage.content}`
                                  : conv.lastMessage.content}
                              </p>
                            </div>
                          </button>
                        ))}
                      </>
                    )}

                    {/* All registered users available to chat with */}
                    {newUsers.length > 0 && (
                      <>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 pt-3 pb-1">
                          Usuarios disponibles
                        </p>
                        {newUsers.map((user) => (
                          <button
                            key={user.username}
                            onClick={() => openConversation(user.username)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors text-left"
                          >
                            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-border bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center shrink-0">
                              {user.profilePhotoUrl ? (
                                <img
                                  src={user.profilePhotoUrl}
                                  alt={user.username}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = "none";
                                  }}
                                />
                              ) : (
                                <span className="text-white text-sm font-bold">
                                  {user.username.slice(0, 2).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="text-sm font-semibold truncate">
                                  {user.username}
                                </p>
                                {user.isVip && (
                                  <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Toca para chatear
                              </p>
                            </div>
                          </button>
                        ))}
                      </>
                    )}

                    {searchQuery && newUsers.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No se encontraron usuarios con &quot;{searchQuery}&quot;
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Context Menu (rendered outside Sheet to avoid z-index issues) */}
      {contextMenu && (
        <MessageContextMenu
          menu={contextMenu}
          onClose={closeContextMenu}
          onEdit={startEdit}
          onDelete={deleteMessage}
        />
      )}
    </>
  );
}
