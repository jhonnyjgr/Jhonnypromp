import { supabase } from "./supabase";

export interface StoredMessage {
  id: string;
  fromUser: string;
  toUser: string;
  content: string;
  read: boolean;
  createdAt: string;
  editedAt?: string;
}

function mapDbRowToStoredMessage(row: Record<string, unknown>): StoredMessage {
  return {
    id: row.id as string,
    fromUser: row.from_user as string,
    toUser: row.to_user as string,
    content: row.content as string,
    read: row.read as boolean,
    createdAt: row.created_at as string,
    editedAt: (row.edited_at as string) || undefined,
  };
}

export async function sendMessage(
  fromUser: string,
  toUser: string,
  content: string
): Promise<StoredMessage> {
  const message: StoredMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    fromUser: fromUser.toLowerCase(),
    toUser: toUser.toLowerCase(),
    content: content.trim().slice(0, 2000),
    read: false,
    createdAt: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("messages")
    .insert({
      id: message.id,
      from_user: message.fromUser,
      to_user: message.toUser,
      content: message.content,
      read: false,
    })
    .select()
    .single();

  if (error || !data) {
    return message;
  }

  return mapDbRowToStoredMessage(data);
}

export async function getConversation(
  user1: string,
  user2: string,
  limit = 50
): Promise<StoredMessage[]> {
  const u1 = user1.toLowerCase();
  const u2 = user2.toLowerCase();

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(
      `and(from_user.ilike.${u1},to_user.ilike.${u2}),and(from_user.ilike.${u2},to_user.ilike.${u1})`
    )
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error || !data) return [];

  // Get the last N messages (supabase returns from the start, we want the latest batch)
  const sliced = data.slice(-limit);
  return sliced.map(mapDbRowToStoredMessage);
}

export async function getConversationsForUser(username: string): Promise<{
  partner: string;
  lastMessage: StoredMessage;
  unreadCount: number;
}[]> {
  const u = username.toLowerCase();

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`from_user.ilike.${u},to_user.ilike.${u}`)
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  const conversationMap = new Map<
    string,
    { lastMessage: StoredMessage; unreadCount: number }
  >();

  for (const row of data) {
    const msg = mapDbRowToStoredMessage(row);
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

export async function updateMessageUsernames(
  oldUsername: string,
  newUsername: string
): Promise<void> {
  const old = oldUsername.toLowerCase();
  const newU = newUsername.toLowerCase();

  // Update from_user
  await supabase
    .from("messages")
    .update({ from_user: newU })
    .ilike("from_user", old);

  // Update to_user
  await supabase
    .from("messages")
    .update({ to_user: newU })
    .ilike("to_user", old);
}

export async function deleteMessage(
  messageId: string,
  username: string
): Promise<boolean> {
  const u = username.toLowerCase();

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("id", messageId)
    .single();

  if (error || !data) return false;

  // Only the sender can delete their own message
  if (data.from_user !== u) return false;

  const { error: deleteError } = await supabase
    .from("messages")
    .delete()
    .eq("id", messageId);

  return !deleteError;
}

export async function editMessage(
  messageId: string,
  username: string,
  newContent: string
): Promise<StoredMessage | null> {
  const u = username.toLowerCase();

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("id", messageId)
    .single();

  if (error || !data) return null;

  // Only the sender can edit their own message
  if (data.from_user !== u) return null;

  const { data: updatedData, error: updateError } = await supabase
    .from("messages")
    .update({
      content: newContent.trim().slice(0, 2000),
      edited_at: new Date().toISOString(),
    })
    .eq("id", messageId)
    .select()
    .single();

  if (updateError || !updatedData) return null;

  return mapDbRowToStoredMessage(updatedData);
}

export async function deleteConversation(
  user1: string,
  user2: string
): Promise<boolean> {
  const u1 = user1.toLowerCase();
  const u2 = user2.toLowerCase();

  const { error } = await supabase
    .from("messages")
    .delete()
    .or(
      `and(from_user.ilike.${u1},to_user.ilike.${u2}),and(from_user.ilike.${u2},to_user.ilike.${u1})`
    );

  return !error;
}

export async function markMessagesAsRead(
  fromUser: string,
  toUser: string
): Promise<void> {
  const fu = fromUser.toLowerCase();
  const tu = toUser.toLowerCase();

  await supabase
    .from("messages")
    .update({ read: true })
    .eq("from_user", fu)
    .eq("to_user", tu)
    .eq("read", false);
}
