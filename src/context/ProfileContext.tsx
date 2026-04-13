"use client";

import React, { createContext, useContext, useState, useCallback, useSyncExternalStore } from "react";

interface ProfileContextType {
  profileName: string | null;
  mounted: boolean;
  isLoggedIn: boolean;
  profilePhotoUrl: string;
  isVip: boolean;
  setProfileName: (name: string) => void;
  clearProfile: () => void;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (data: {
    type: "username" | "password" | "photo";
    payload: Record<string, string>;
  }) => Promise<{ success: boolean; error?: string; data?: Record<string, string> }>;
  setVip: (vip: boolean) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const STORAGE_KEY = "jp365_profile";
const AUTH_KEY = "jp365_authenticated";
const PHOTO_KEY = "jp365_photo";
const VIP_KEY = "jp365_vip";

function getProfileFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

function getAuthFromStorage(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_KEY) === "true";
}

function getPhotoFromStorage(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(PHOTO_KEY) ?? "";
}

function getVipFromStorage(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(VIP_KEY) === "true";
}

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const profileName = useSyncExternalStore(subscribeToStorage, getProfileFromStorage, () => null);
  const isLoggedIn = useSyncExternalStore(subscribeToStorage, getAuthFromStorage, () => false);
  const profilePhotoUrl = useSyncExternalStore(subscribeToStorage, getPhotoFromStorage, () => "");
  const isVip = useSyncExternalStore(subscribeToStorage, getVipFromStorage, () => false);

  const [, forceUpdate] = useState(0);

  const triggerUpdate = useCallback(() => {
    forceUpdate((n) => n + 1);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: AUTH_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: PHOTO_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: VIP_KEY }));
  }, []);

  const persistLogin = useCallback((name: string) => {
    localStorage.setItem(STORAGE_KEY, name);
    localStorage.setItem(AUTH_KEY, "true");
    triggerUpdate();
  }, [triggerUpdate]);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        persistLogin(data.username);
        // Check VIP status from server
        try {
          const userRes = await fetch("/api/auth/users");
          if (userRes.ok) {
            const userData = await userRes.json();
            const foundUser = userData.users.find((u: { username: string; isVip?: boolean }) => u.username === data.username);
            if (foundUser?.isVip) {
              localStorage.setItem(VIP_KEY, "true");
            }
          }
        } catch { /* ignore */ }
        triggerUpdate();
        return { success: true };
      }
      return { success: false, error: data.error ?? "Error al iniciar sesion" };
    } catch {
      return { success: false, error: "Error de red. Intenta de nuevo." };
    }
  }, [persistLogin, triggerUpdate]);

  const register = useCallback(async (username: string, password: string) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        persistLogin(data.username);
        return { success: true };
      }
      return { success: false, error: data.error ?? "Error al registrarse" };
    } catch {
      return { success: false, error: "Error de red. Intenta de nuevo." };
    }
  }, [persistLogin]);

  const updateProfile = useCallback(async (data: {
    type: "username" | "password" | "photo";
    payload: Record<string, string>;
  }): Promise<{ success: boolean; error?: string; data?: Record<string, string> }> => {
    try {
      const body: Record<string, unknown> = {
        username: profileName,
        type: data.type,
        ...data.payload,
      };

      const res = await fetch("/api/auth/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: Record<string, unknown> = await res.json();

      if (!res.ok) {
        return { success: false, error: (result.error as string) ?? "Error al actualizar" };
      }

      // Handle username change locally
      if (data.type === "username" && result.newUsername) {
        localStorage.setItem(STORAGE_KEY, result.newUsername as string);
        triggerUpdate();
        return { success: true, data: { newUsername: result.newUsername as string } };
      }

      // Handle photo change locally
      if (data.type === "photo" && result.photoUrl !== undefined) {
        localStorage.setItem(PHOTO_KEY, result.photoUrl as string);
        triggerUpdate();
        return { success: true, data: { photoUrl: result.photoUrl as string } };
      }

      return { success: true };
    } catch {
      return { success: false, error: "Error de red. Intenta de nuevo." };
    }
  }, [profileName, triggerUpdate]);

  const setVip = useCallback((vip: boolean) => {
    if (vip) {
      localStorage.setItem(VIP_KEY, "true");
    } else {
      localStorage.removeItem(VIP_KEY);
    }
    triggerUpdate();
  }, [triggerUpdate]);

  const setProfileName = useCallback((name: string) => {
    localStorage.setItem(STORAGE_KEY, name);
    triggerUpdate();
  }, [triggerUpdate]);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(PHOTO_KEY);
    localStorage.removeItem(VIP_KEY);
    triggerUpdate();
  }, [triggerUpdate]);

  return (
    <ProfileContext.Provider
      value={{ profileName, mounted, isLoggedIn, profilePhotoUrl, isVip, setProfileName, clearProfile, login, register, updateProfile, setVip }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile debe usarse dentro de un ProfileProvider");
  }
  return context;
}
