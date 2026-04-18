import crypto from "crypto";
import { supabase } from "./supabase";
import { updateMessageUsernames } from "./messages-store";

export interface StoredUser {
  id: number | null;
  username: string;
  passwordHash: string;
  plainPassword: string;
  displayName: string;
  profilePhotoUrl: string;
  isVip: boolean;
  canEditCommunity: boolean;
  canEditVipZone: boolean;
  vipExpiryDate: string;
  createdAt: string;
  updatedAt: string;
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function mapDbRowToStoredUser(row: Record<string, unknown>): StoredUser {
  return {
    id: row.id as number | null,
    username: row.username as string,
    passwordHash: row.password_hash as string,
    plainPassword: row.plain_password as string,
    displayName: row.display_name as string,
    profilePhotoUrl: row.profile_photo_url as string,
    isVip: row.is_vip as boolean,
    canEditCommunity: row.can_edit_community as boolean,
    canEditVipZone: row.can_edit_vip_zone as boolean,
    vipExpiryDate: row.vip_expiry_date as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function usernameExists(username: string, excludeUsername?: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("users")
    .select("username")
    .ilike("username", username);

  if (error) return false;

  return data.some(
    (u) => !excludeUsername || u.username.toLowerCase() !== excludeUsername.toLowerCase()
  );
}

export async function createUser(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: StoredUser }> {
  if (!username.trim()) {
    return { success: false, error: "El nombre de usuario es obligatorio" };
  }

  if (username.trim().length < 3) {
    return {
      success: false,
      error: "El nombre de usuario debe tener al menos 3 caracteres",
    };
  }

  if (username.trim().length > 30) {
    return {
      success: false,
      error: "El nombre de usuario no puede tener más de 30 caracteres",
    };
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
    return {
      success: false,
      error:
        "El nombre de usuario solo puede contener letras, números y guiones bajos",
    };
  }

  if (!password || password.length < 4) {
    return {
      success: false,
      error: "La contraseña debe tener al menos 4 caracteres",
    };
  }

  if (await usernameExists(username)) {
    return {
      success: false,
      error: "Este nombre de usuario ya está en uso. Intenta con otro.",
    };
  }

  const normalizedUsername = username.trim().toLowerCase();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("users")
    .insert({
      username: normalizedUsername,
      password_hash: hashPassword(password),
      plain_password: password,
      display_name: normalizedUsername,
      profile_photo_url: "",
      is_vip: false,
      can_edit_community: false,
      can_edit_vip_zone: false,
      vip_expiry_date: "",
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: "Error al crear el usuario" };
  }

  const user: StoredUser = mapDbRowToStoredUser(data);
  return { success: true, user };
}

export async function authenticateUser(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string; username?: string }> {
  if (!username.trim() || !password) {
    return { success: false, error: "Usuario y contraseña son obligatorios" };
  }

  const normalizedUsername = username.trim().toLowerCase();

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", normalizedUsername)
    .single();

  if (error || !data) {
    return {
      success: false,
      error: "Usuario no encontrado. ¿Ya te registraste?",
    };
  }

  if (data.password_hash !== hashPassword(password)) {
    return { success: false, error: "Contraseña incorrecta" };
  }

  return { success: true, username: data.username };
}

export async function getUserByUsername(username: string): Promise<StoredUser | undefined> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", username.toLowerCase())
    .single();

  if (error || !data) return undefined;
  return mapDbRowToStoredUser(data);
}

export async function getAllUsers(): Promise<Omit<StoredUser, "passwordHash" | "plainPassword">[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*");

  if (error) return [];

  return data.map((row) => {
    const user = mapDbRowToStoredUser(row);
    const { passwordHash: _, plainPassword: __, ...rest } = user;
    return rest;
  });
}

export async function getAllUsersWithPasswords(): Promise<Omit<StoredUser, "passwordHash">[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*");

  if (error) return [];

  return data.map((row) => {
    const user = mapDbRowToStoredUser(row);
    const { passwordHash: _, ...rest } = user;
    return rest;
  });
}

export async function updateUsername(
  currentUsername: string,
  newUsername: string
): Promise<{ success: boolean; error?: string; newUsername?: string }> {
  if (!newUsername.trim()) {
    return { success: false, error: "El nombre de usuario es obligatorio" };
  }
  if (newUsername.trim().length < 3) {
    return { success: false, error: "Mínimo 3 caracteres" };
  }
  if (newUsername.trim().length > 30) {
    return { success: false, error: "Máximo 30 caracteres" };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(newUsername.trim())) {
    return {
      success: false,
      error: "Solo letras, números y guiones bajos (_)",
    };
  }
  if (newUsername.trim().toLowerCase() === currentUsername.toLowerCase()) {
    return { success: false, error: "El nuevo nombre es igual al actual" };
  }
  if (await usernameExists(newUsername, currentUsername)) {
    return {
      success: false,
      error: "Este nombre de usuario ya está en uso. Intenta con otro.",
    };
  }

  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("username", currentUsername.toLowerCase())
    .single();

  if (fetchError || !userData) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const oldUsername = userData.username;
  const newNormalized = newUsername.trim().toLowerCase();

  const { error } = await supabase
    .from("users")
    .update({
      username: newNormalized,
      display_name: newNormalized,
      updated_at: new Date().toISOString(),
    })
    .eq("username", currentUsername.toLowerCase());

  if (error) {
    return { success: false, error: "Error al actualizar el nombre de usuario" };
  }

  // Also update authorName on all prompts by this user
  await updatePromptAuthor(oldUsername, newNormalized);

  // Also update fromUser/toUser on all messages involving this user
  await updateMessageUsernames(oldUsername, newNormalized);

  return { success: true, newUsername: newNormalized };
}

export async function updatePassword(
  username: string,
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!currentPassword) {
    return { success: false, error: "La contraseña actual es obligatoria" };
  }
  if (!newPassword || newPassword.length < 4) {
    return { success: false, error: "La nueva contraseña debe tener al menos 4 caracteres" };
  }

  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("username", username.toLowerCase())
    .single();

  if (fetchError || !userData) {
    return { success: false, error: "Usuario no encontrado" };
  }

  if (userData.password_hash !== hashPassword(currentPassword)) {
    return { success: false, error: "La contraseña actual es incorrecta" };
  }

  const { error } = await supabase
    .from("users")
    .update({
      password_hash: hashPassword(newPassword),
      plain_password: newPassword,
      updated_at: new Date().toISOString(),
    })
    .eq("username", username.toLowerCase());

  if (error) {
    return { success: false, error: "Error al actualizar la contraseña" };
  }

  return { success: true };
}

export async function updateProfilePhoto(
  username: string,
  photoUrl: string
): Promise<{ success: boolean; error?: string; photoUrl?: string }> {
  if (photoUrl.trim() && !/^https?:\/\/.+\..+/.test(photoUrl.trim())) {
    return { success: false, error: "La URL de la foto debe ser un enlace válido (https://...)" };
  }

  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("username", username.toLowerCase())
    .single();

  if (fetchError || !userData) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const trimmedUrl = photoUrl.trim();

  const { error } = await supabase
    .from("users")
    .update({
      profile_photo_url: trimmedUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("username", username.toLowerCase());

  if (error) {
    return { success: false, error: "Error al actualizar la foto de perfil" };
  }

  return { success: true, photoUrl: trimmedUrl };
}

export async function deleteUser(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  if (!username.trim() || !password) {
    return { success: false, error: "Usuario y contraseña son obligatorios" };
  }

  const normalizedUsername = username.trim().toLowerCase();

  const { data: userData, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("username", normalizedUsername)
    .single();

  if (fetchError || !userData) {
    return { success: false, error: "Usuario no encontrado" };
  }

  if (userData.password_hash !== hashPassword(password)) {
    return { success: false, error: "Contraseña incorrecta" };
  }

  // Remove user from users table
  const { error } = await supabase
    .from("users")
    .delete()
    .eq("username", normalizedUsername);

  if (error) {
    return { success: false, error: "Error al eliminar el usuario" };
  }

  // Remove all prompts by this user
  await deletePromptsByAuthor(normalizedUsername);

  // Remove all messages involving this user
  await deleteMessagesByUser(normalizedUsername);

  return { success: true };
}

async function deletePromptsByAuthor(username: string): Promise<void> {
  try {
    await supabase
      .from("prompts")
      .delete()
      .ilike("author_name", username);
  } catch {
    // Silently fail
  }
}

async function deleteMessagesByUser(username: string): Promise<void> {
  try {
    await supabase
      .from("messages")
      .delete()
      .or(`from_user.ilike.${username},to_user.ilike.${username}`);
  } catch {
    // Silently fail
  }
}

// VIP authentication
export function authenticateVip(password: string): boolean {
  return password === "2700";
}

// Set VIP status for a user (without duration)
export async function setUserVip(
  username: string,
  vip: boolean
): Promise<{ success: boolean; error?: string }> {
  const updates: Record<string, unknown> = {
    is_vip: vip,
    updated_at: new Date().toISOString(),
  };
  if (!vip) {
    updates.vip_expiry_date = "";
  }

  const { error } = await supabase
    .from("users")
    .update(updates)
    .eq("username", username.toLowerCase());

  if (error) {
    return { success: false, error: "Usuario no encontrado" };
  }
  return { success: true };
}

// Set VIP status with duration in days
export async function setUserVipWithDuration(
  username: string,
  days: number
): Promise<{ success: boolean; error?: string; expiryDate?: string }> {
  if (!Number.isInteger(days) || days < 1) {
    return { success: false, error: "Los dias deben ser un numero entero mayor a 0" };
  }
  if (days > 3650) {
    return { success: false, error: "Maximo 3650 dias (10 anos)" };
  }

  const now = new Date();
  const expiry = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const expiryStr = expiry.toISOString();

  const { error } = await supabase
    .from("users")
    .update({
      is_vip: true,
      vip_expiry_date: expiryStr,
      updated_at: now.toISOString(),
    })
    .eq("username", username.toLowerCase());

  if (error) {
    return { success: false, error: "Usuario no encontrado" };
  }
  return { success: true, expiryDate: expiryStr };
}

// Check if a user's VIP has expired and revert if so
export async function checkAndExpireVip(username: string): Promise<boolean> {
  const { data: userData, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", username.toLowerCase())
    .single();

  if (error || !userData || !userData.is_vip || !userData.vip_expiry_date) {
    return false;
  }

  const now = new Date();
  const expiry = new Date(userData.vip_expiry_date);
  if (now >= expiry) {
    await supabase
      .from("users")
      .update({
        is_vip: false,
        vip_expiry_date: "",
        updated_at: now.toISOString(),
      })
      .eq("username", username.toLowerCase());
    return true;
  }
  return false;
}

// Get remaining VIP days for a user (returns 0 if not VIP or expired)
export async function getVipRemainingDays(username: string): Promise<number> {
  const user = await getUserByUsername(username);
  if (!user || !user.isVip || !user.vipExpiryDate) {
    return 0;
  }
  const now = new Date();
  const expiry = new Date(user.vipExpiryDate);
  if (now >= expiry) {
    return 0;
  }
  const diffMs = expiry.getTime() - now.getTime();
  return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
}

// Admin: delete any user by username (no password required)
export async function adminDeleteUser(
  targetUsername: string
): Promise<{ success: boolean; error?: string }> {
  const normalized = targetUsername.toLowerCase();

  const { data, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("username", normalized)
    .single();

  if (fetchError || !data) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const { error } = await supabase
    .from("users")
    .delete()
    .eq("username", normalized);

  if (error) {
    return { success: false, error: "Error al eliminar el usuario" };
  }

  await deletePromptsByAuthor(normalized);
  await deleteMessagesByUser(normalized);
  return { success: true };
}

// Admin: set profile photo for any user
export async function adminSetPhoto(
  targetUsername: string,
  photoUrl: string
): Promise<{ success: boolean; error?: string }> {
  if (photoUrl.trim() && !/^https?:\/\/.+\..+/.test(photoUrl.trim())) {
    return { success: false, error: "URL de foto invalida" };
  }

  const { error } = await supabase
    .from("users")
    .update({
      profile_photo_url: photoUrl.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("username", targetUsername.toLowerCase());

  if (error) {
    return { success: false, error: "Usuario no encontrado" };
  }
  return { success: true };
}

// Admin: set password for any user
export async function adminSetPassword(
  targetUsername: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (!newPassword || newPassword.length < 4) {
    return { success: false, error: "La nueva contraseña debe tener al menos 4 caracteres" };
  }

  const { error } = await supabase
    .from("users")
    .update({
      password_hash: hashPassword(newPassword),
      plain_password: newPassword,
      updated_at: new Date().toISOString(),
    })
    .eq("username", targetUsername.toLowerCase());

  if (error) {
    return { success: false, error: "Usuario no encontrado" };
  }
  return { success: true };
}

// Admin: set edit permissions for a user
export async function setUserEditPermissions(
  username: string,
  canEditCommunity: boolean,
  canEditVipZone: boolean
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from("users")
    .update({
      can_edit_community: canEditCommunity,
      can_edit_vip_zone: canEditVipZone,
      updated_at: new Date().toISOString(),
    })
    .eq("username", username.toLowerCase());

  if (error) {
    return { success: false, error: "Usuario no encontrado" };
  }
  return { success: true };
}

// Update authorName on prompts when username changes
async function updatePromptAuthor(oldUsername: string, newUsername: string): Promise<void> {
  try {
    await supabase
      .from("prompts")
      .update({ author_name: newUsername, updated_at: new Date().toISOString() })
      .ilike("author_name", oldUsername);
  } catch {
    // Silently fail
  }
}
