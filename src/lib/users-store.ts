import fs from "fs";
import path from "path";
import crypto from "crypto";
import { updateMessageUsernames } from "./messages-store";
import { ensureDataFiles, getDataDir } from "./data-init";

const DATA_DIR = getDataDir();

export interface StoredUser {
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

interface UsersData {
  users: StoredUser[];
}

function readUsersData(): UsersData {
  ensureDataFiles();
  const filePath = path.join(DATA_DIR, "users.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeUsersData(data: UsersData): void {
  const filePath = path.join(DATA_DIR, "users.json");
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function usernameExists(username: string, excludeUsername?: string): boolean {
  const data = readUsersData();
  return data.users.some(
    (u) =>
      u.username.toLowerCase() === username.toLowerCase() &&
      (!excludeUsername || u.username.toLowerCase() !== excludeUsername.toLowerCase())
  );
}

export function createUser(
  username: string,
  password: string
): { success: boolean; error?: string; user?: StoredUser } {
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

  if (usernameExists(username)) {
    return {
      success: false,
      error: "Este nombre de usuario ya está en uso. Intenta con otro.",
    };
  }

  const user: StoredUser = {
    username: username.trim().toLowerCase(),
    passwordHash: hashPassword(password),
    plainPassword: password,
    displayName: username.trim().toLowerCase(),
    profilePhotoUrl: "",
    isVip: false,
    canEditCommunity: false,
    canEditVipZone: false,
    vipExpiryDate: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const data = readUsersData();
  data.users.push(user);
  writeUsersData(data);

  return { success: true, user };
}

export function authenticateUser(
  username: string,
  password: string
): { success: boolean; error?: string; username?: string } {
  if (!username.trim() || !password) {
    return { success: false, error: "Usuario y contraseña son obligatorios" };
  }

  const data = readUsersData();
  const normalizedUsername = username.trim().toLowerCase();
  const user = data.users.find((u) => u.username === normalizedUsername);

  if (!user) {
    return {
      success: false,
      error: "Usuario no encontrado. ¿Ya te registraste?",
    };
  }

  if (user.passwordHash !== hashPassword(password)) {
    return { success: false, error: "Contraseña incorrecta" };
  }

  return { success: true, username: user.username };
}

export function getUserByUsername(username: string): StoredUser | undefined {
  const data = readUsersData();
  return data.users.find((u) => u.username === username.toLowerCase());
}

export function getAllUsers(): Omit<StoredUser, "passwordHash">[] {
  const data = readUsersData();
  return data.users.map(({ passwordHash: _, ...rest }) => rest);
}

export function getAllUsersWithPasswords(): Omit<StoredUser, "passwordHash">[] {
  const data = readUsersData();
  return data.users.map(({ passwordHash: _, ...rest }) => rest);
}

export function updateUsername(
  currentUsername: string,
  newUsername: string
): { success: boolean; error?: string; newUsername?: string } {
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
  if (usernameExists(newUsername, currentUsername)) {
    return {
      success: false,
      error: "Este nombre de usuario ya está en uso. Intenta con otro.",
    };
  }

  const data = readUsersData();
  const userIndex = data.users.findIndex(
    (u) => u.username === currentUsername.toLowerCase()
  );
  if (userIndex === -1) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const oldUsername = data.users[userIndex].username;
  const newNormalized = newUsername.trim().toLowerCase();
  data.users[userIndex].username = newNormalized;
  data.users[userIndex].displayName = newNormalized;
  data.users[userIndex].updatedAt = new Date().toISOString();
  writeUsersData(data);

  // Also update authorName on all prompts by this user
  updatePromptAuthor(oldUsername, newNormalized);

  // Also update fromUser/toUser on all messages involving this user
  updateMessageUsernames(oldUsername, newNormalized);

  return { success: true, newUsername: newNormalized };
}

export function updatePassword(
  username: string,
  currentPassword: string,
  newPassword: string
): { success: boolean; error?: string } {
  if (!currentPassword) {
    return { success: false, error: "La contraseña actual es obligatoria" };
  }
  if (!newPassword || newPassword.length < 4) {
    return { success: false, error: "La nueva contraseña debe tener al menos 4 caracteres" };
  }

  const data = readUsersData();
  const user = data.users.find((u) => u.username === username.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }

  if (user.passwordHash !== hashPassword(currentPassword)) {
    return { success: false, error: "La contraseña actual es incorrecta" };
  }

  user.passwordHash = hashPassword(newPassword);
  user.plainPassword = newPassword;
  user.updatedAt = new Date().toISOString();
  writeUsersData(data);

  return { success: true };
}

export function updateProfilePhoto(
  username: string,
  photoUrl: string
): { success: boolean; error?: string; photoUrl?: string } {
  if (photoUrl.trim() && !/^https?:\/\/.+\..+/.test(photoUrl.trim())) {
    return { success: false, error: "La URL de la foto debe ser un enlace válido (https://...)" };
  }

  const data = readUsersData();
  const user = data.users.find((u) => u.username === username.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }

  user.profilePhotoUrl = photoUrl.trim();
  user.updatedAt = new Date().toISOString();
  writeUsersData(data);

  return { success: true, photoUrl: photoUrl.trim() };
}

export function deleteUser(
  username: string,
  password: string
): { success: boolean; error?: string } {
  if (!username.trim() || !password) {
    return { success: false, error: "Usuario y contraseña son obligatorios" };
  }

  const data = readUsersData();
  const normalizedUsername = username.trim().toLowerCase();
  const userIndex = data.users.findIndex(
    (u) => u.username === normalizedUsername
  );

  if (userIndex === -1) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const user = data.users[userIndex];
  if (user.passwordHash !== hashPassword(password)) {
    return { success: false, error: "Contraseña incorrecta" };
  }

  // Remove user from users.json
  data.users.splice(userIndex, 1);
  writeUsersData(data);

  // Remove all prompts by this user
  deletePromptsByAuthor(normalizedUsername);

  // Remove all messages involving this user
  deleteMessagesByUser(normalizedUsername);

  return { success: true };
}

function deletePromptsByAuthor(username: string): void {
  try {
    const promptsPath = path.join(DATA_DIR, "prompts.json");
    const raw = fs.readFileSync(promptsPath, "utf-8");
    const promptsData = JSON.parse(raw);

    if (promptsData.prompts && Array.isArray(promptsData.prompts)) {
      const filtered = promptsData.prompts.filter(
        (p: Record<string, unknown>) =>
          typeof p.authorName !== "string" ||
          p.authorName.toLowerCase() !== username.toLowerCase()
      );
      fs.writeFileSync(
        promptsPath,
        JSON.stringify({ prompts: filtered }, null, 2),
        "utf-8"
      );
    }
  } catch {
    // Silently fail if prompts.json doesn't exist
  }
}

function deleteMessagesByUser(username: string): void {
  try {
    const messagesPath = path.join(DATA_DIR, "messages.json");
    const raw = fs.readFileSync(messagesPath, "utf-8");
    const messagesData = JSON.parse(raw);

    if (messagesData.messages && Array.isArray(messagesData.messages)) {
      const filtered = messagesData.messages.filter(
        (m: Record<string, unknown>) =>
          m.fromUser !== username && m.toUser !== username
      );
      fs.writeFileSync(
        messagesPath,
        JSON.stringify({ messages: filtered }, null, 2),
        "utf-8"
      );
    }
  } catch {
    // Silently fail if messages.json doesn't exist
  }
}

// VIP authentication
export function authenticateVip(password: string): boolean {
  return password === "2700";
}

// Set VIP status for a user (without duration)
export function setUserVip(
  username: string,
  vip: boolean
): { success: boolean; error?: string } {
  const data = readUsersData();
  const user = data.users.find((u) => u.username === username.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }
  user.isVip = vip;
  if (!vip) {
    user.vipExpiryDate = "";
  }
  user.updatedAt = new Date().toISOString();
  writeUsersData(data);
  return { success: true };
}

// Set VIP status with duration in days
export function setUserVipWithDuration(
  username: string,
  days: number
): { success: boolean; error?: string; expiryDate?: string } {
  if (!Number.isInteger(days) || days < 1) {
    return { success: false, error: "Los dias deben ser un numero entero mayor a 0" };
  }
  if (days > 3650) {
    return { success: false, error: "Maximo 3650 dias (10 anos)" };
  }
  const data = readUsersData();
  const user = data.users.find((u) => u.username === username.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }
  const now = new Date();
  const expiry = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const expiryStr = expiry.toISOString();
  user.isVip = true;
  user.vipExpiryDate = expiryStr;
  user.updatedAt = now.toISOString();
  writeUsersData(data);
  return { success: true, expiryDate: expiryStr };
}

// Check if a user's VIP has expired and revert if so
export function checkAndExpireVip(username: string): boolean {
  const data = readUsersData();
  const user = data.users.find((u) => u.username === username.toLowerCase());
  if (!user || !user.isVip || !user.vipExpiryDate) {
    return false;
  }
  const now = new Date();
  const expiry = new Date(user.vipExpiryDate);
  if (now >= expiry) {
    user.isVip = false;
    user.vipExpiryDate = "";
    user.updatedAt = now.toISOString();
    writeUsersData(data);
    return true; // returned true = was expired and reverted
  }
  return false;
}

// Get remaining VIP days for a user (returns 0 if not VIP or expired)
export function getVipRemainingDays(username: string): number {
  const user = getUserByUsername(username);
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
export function adminDeleteUser(
  targetUsername: string
): { success: boolean; error?: string } {
  const data = readUsersData();
  const normalized = targetUsername.toLowerCase();
  const userIndex = data.users.findIndex((u) => u.username === normalized);
  if (userIndex === -1) {
    return { success: false, error: "Usuario no encontrado" };
  }
  data.users.splice(userIndex, 1);
  writeUsersData(data);
  deletePromptsByAuthor(normalized);
  deleteMessagesByUser(normalized);
  return { success: true };
}

// Admin: set profile photo for any user
export function adminSetPhoto(
  targetUsername: string,
  photoUrl: string
): { success: boolean; error?: string } {
  if (photoUrl.trim() && !/^https?:\/\/.+\..+/.test(photoUrl.trim())) {
    return { success: false, error: "URL de foto invalida" };
  }
  const data = readUsersData();
  const user = data.users.find((u) => u.username === targetUsername.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }
  user.profilePhotoUrl = photoUrl.trim();
  user.updatedAt = new Date().toISOString();
  writeUsersData(data);
  return { success: true };
}

// Admin: set password for any user
export function adminSetPassword(
  targetUsername: string,
  newPassword: string
): { success: boolean; error?: string } {
  if (!newPassword || newPassword.length < 4) {
    return { success: false, error: "La nueva contraseña debe tener al menos 4 caracteres" };
  }
  const data = readUsersData();
  const user = data.users.find((u) => u.username === targetUsername.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }
  user.passwordHash = hashPassword(newPassword);
  user.plainPassword = newPassword;
  user.updatedAt = new Date().toISOString();
  writeUsersData(data);
  return { success: true };
}

// Admin: set edit permissions for a user
export function setUserEditPermissions(
  username: string,
  canEditCommunity: boolean,
  canEditVipZone: boolean
): { success: boolean; error?: string } {
  const data = readUsersData();
  const user = data.users.find((u) => u.username === username.toLowerCase());
  if (!user) {
    return { success: false, error: "Usuario no encontrado" };
  }
  user.canEditCommunity = canEditCommunity;
  user.canEditVipZone = canEditVipZone;
  user.updatedAt = new Date().toISOString();
  writeUsersData(data);
  return { success: true };
}

// Update authorName on prompts when username changes
function updatePromptAuthor(oldUsername: string, newUsername: string): void {
  try {
    const promptsPath = path.join(DATA_DIR, "prompts.json");
    const raw = fs.readFileSync(promptsPath, "utf-8");
    const promptsData = JSON.parse(raw);

    if (promptsData.prompts && Array.isArray(promptsData.prompts)) {
      let updated = false;
      promptsData.prompts = promptsData.prompts.map((p: Record<string, unknown>) => {
        if (
          typeof p.authorName === "string" &&
          p.authorName.toLowerCase() === oldUsername.toLowerCase()
        ) {
          updated = true;
          return { ...p, authorName: newUsername };
        }
        return p;
      });

      if (updated) {
        fs.writeFileSync(promptsPath, JSON.stringify(promptsData, null, 2), "utf-8");
      }
    }
  } catch {
    // Silently fail if prompts.json doesn't exist
  }
}
