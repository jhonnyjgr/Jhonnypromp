import fs from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");

export interface StoredUser {
  username: string;
  passwordHash: string;
  createdAt: string;
}

interface UsersData {
  users: StoredUser[];
}

function readUsersData(): UsersData {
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

export function usernameExists(username: string): boolean {
  const data = readUsersData();
  return data.users.some(
    (u) => u.username.toLowerCase() === username.toLowerCase()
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
    createdAt: new Date().toISOString(),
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
