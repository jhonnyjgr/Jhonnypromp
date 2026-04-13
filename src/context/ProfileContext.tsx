"use client";

import React, { createContext, useContext, useState, useCallback, useSyncExternalStore } from "react";

interface ProfileContextType {
  profileName: string | null;
  mounted: boolean;
  isLoggedIn: boolean;
  setProfileName: (name: string) => void;
  clearProfile: () => void;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const STORAGE_KEY = "jp365_profile";
const AUTH_KEY = "jp365_authenticated";

function getProfileFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

function getAuthFromStorage(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_KEY) === "true";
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

  const [, forceUpdate] = useState(0);

  const persistLogin = useCallback((name: string) => {
    localStorage.setItem(STORAGE_KEY, name);
    localStorage.setItem(AUTH_KEY, "true");
    forceUpdate((n) => n + 1);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: AUTH_KEY }));
  }, []);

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
        return { success: true };
      }
      return { success: false, error: data.error ?? "Error al iniciar sesión" };
    } catch {
      return { success: false, error: "Error de red. Inténtalo de nuevo." };
    }
  }, [persistLogin]);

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
      return { success: false, error: "Error de red. Inténtalo de nuevo." };
    }
  }, [persistLogin]);

  const setProfileName = useCallback((name: string) => {
    localStorage.setItem(STORAGE_KEY, name);
    forceUpdate((n) => n + 1);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
  }, []);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AUTH_KEY);
    forceUpdate((n) => n + 1);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: AUTH_KEY }));
  }, []);

  return (
    <ProfileContext.Provider
      value={{ profileName, mounted, isLoggedIn, setProfileName, clearProfile, login, register }}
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
