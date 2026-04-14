import fs from "fs";
import path from "path";
import { ensureDataFiles, getDataDir } from "./data-init";

const DATA_DIR = getDataDir();

export interface StoredMessage {
  id: string;
  fromUser: string;
  toUser: string;
  content: string;
  read: boolean;
  createdAt: string;
  editedAt?: string;
}

interface MessagesData {
  messages: StoredMessage[];
}

function readMessagesData(): MessagesData {
  ensureDataFiles();
  const filePath = path.join(DATA_DIR, "messages.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeMessagesData(data: MessagesData): void {
  const filePath = path.join(DATA_DIR, "messages.json");
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export function sendMessage(
  fromUser: string,
  toUser: string,
  content: string
): StoredMessage {
  const message: StoredMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    fromUser: fromUser.toLowerCase(),
    toUser: toUser.toLowerCase(),
    content: content.trim().slice(0, 2000),
    read: false,
    createdAt: new Date().toISOString(),
  };

  const data = readMessagesData();
  data.messages.push(message);
  writeMessagesData(data);

  return message;
}

export function getConversation(
  user1: string,
  user2: string,
  limit = 50
): StoredMessage[] {
  const data = readMessagesData();
  const u1 = user1.toLowerCase();
  const u2 = user2.toLowerCase();

  return data.messages
    .filter(
      (m) =>
        (m.fromUser === u1 && m.toUser === u2) ||
        (m.fromUser === u2 && m.toUser === u1)
    )
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    .slice(-limit);
}

export function getConversationsForUser(username: string): {
  partner: string;
  lastMessage: StoredMessage;
  unreadCount: number;
}[] {
  const data = readMessagesData();
  const u = username.toLowerCase();

  const userMessages = data.messages.filter(
    (m) => m.fromUser === u || m.toUser === u
  );

  const conversationMap = new Map<
    string,
    { lastMessage: StoredMessage; unreadCount: number }
  >();

  for (const msg of userMessages) {
    const partner = msg.fromUser === u ? msg.toUser : msg.fromUser;
    const existing = conversationMap.get(partner);

    if (!existing) {
      conversationMap.set(partner, {
        lastMessage: msg,
        unreadCount: msg.toUser === u && !msg.read ? 1 : 0,
      });
    } else {
      if (
        new Date(msg.createdAt).getTime() >
        new Date(existing.lastMessage.createdAt).getTime()
      ) {
        conversationMap.set(partner, {
          lastMessage: msg,
          unreadCount: existing.unreadCount + (msg.toUser === u && !msg.read ? 1 : 0),
        });
      } else {
        const newUnread = existing.unreadCount + (msg.toUser === u && !msg.read ? 1 : 0);
        conversationMap.set(partner, {
          lastMessage: existing.lastMessage,
          unreadCount: newUnread,
        });
      }
    }
  }

  return Array.from(conversationMap.entries())
    .map(([partner, val]) => ({ partner, ...val }))
    .sort(
      (a, b) =>
        new Date(b.lastMessage.createdAt).getTime() -
        new Date(a.lastMessage.createdAt).getTime()
    );
}

export function updateMessageUsernames(
  oldUsername: string,
  newUsername: string
): void {
  try {
    const data = readMessagesData();
    const old = oldUsername.toLowerCase();
    const newU = newUsername.toLowerCase();

    let updated = false;
    data.messages = data.messages.map((m) => {
      let changed = false;
      let from = m.fromUser;
      let to = m.toUser;

      if (m.fromUser === old) {
        from = newU;
        changed = true;
      }
      if (m.toUser === old) {
        to = newU;
        changed = true;
      }

      if (changed) {
        updated = true;
        return { ...m, fromUser: from, toUser: to };
      }
      return m;
    });

    if (updated) {
      writeMessagesData(data);
    }
  } catch {
    // Silently fail if messages.json doesn't exist
  }
}

export function deleteMessage(
  messageId: string,
  username: string
): boolean {
  const data = readMessagesData();
  const u = username.toLowerCase();

  const idx = data.messages.findIndex((m) => m.id === messageId);
  if (idx === -1) return false;

  // Only the sender can delete their own message
  if (data.messages[idx].fromUser !== u) return false;

  data.messages.splice(idx, 1);
  writeMessagesData(data);
  return true;
}

export function editMessage(
  messageId: string,
  username: string,
  newContent: string
): StoredMessage | null {
  const data = readMessagesData();
  const u = username.toLowerCase();

  const idx = data.messages.findIndex((m) => m.id === messageId);
  if (idx === -1) return null;

  // Only the sender can edit their own message
  if (data.messages[idx].fromUser !== u) return null;

  const edited: StoredMessage = {
    ...data.messages[idx],
    content: newContent.trim().slice(0, 2000),
    editedAt: new Date().toISOString(),
  };

  data.messages[idx] = edited;
  writeMessagesData(data);
  return edited;
}

export function deleteConversation(
  user1: string,
  user2: string
): boolean {
  try {
    const data = readMessagesData();
    const u1 = user1.toLowerCase();
    const u2 = user2.toLowerCase();

    const originalLength = data.messages.length;
    data.messages = data.messages.filter(
      (m) =>
        !(
          (m.fromUser === u1 && m.toUser === u2) ||
          (m.fromUser === u2 && m.toUser === u1)
        )
    );

    if (data.messages.length < originalLength) {
      writeMessagesData(data);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function markMessagesAsRead(
  fromUser: string,
  toUser: string
): void {
  const data = readMessagesData();
  const fu = fromUser.toLowerCase();
  const tu = toUser.toLowerCase();

  let updated = false;
  data.messages = data.messages.map((m) => {
    if (m.fromUser === fu && m.toUser === tu && !m.read) {
      updated = true;
      return { ...m, read: true };
    }
    return m;
  });

  if (updated) {
    writeMessagesData(data);
  }
}
