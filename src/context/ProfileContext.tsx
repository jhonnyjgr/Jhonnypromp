"use client";

import { createContext, useContext, useState, useCallback, useSyncExternalStore } from "react";

interface ProfileContextType {
  profileName: string | null;
  mounted: boolean;
  setProfileName: (name: string) => void;
  clearProfile: () => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const STORAGE_KEY = "jp365_profile";

function getProfileFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const profileName = useSyncExternalStore(subscribeToStorage, getProfileFromStorage, () => null);

  const [, forceUpdate] = useState(0);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const setProfileName = useCallback((name: string) => {
    localStorage.setItem(STORAGE_KEY, name);
    // Trigger re-render for the sync external store
    forceUpdate((n) => n + 1);
    // Dispatch storage event for cross-tab sync
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
  }, []);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    forceUpdate((n) => n + 1);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
  }, []);

  return (
    <ProfileContext.Provider value={{ profileName, mounted, setProfileName, clearProfile }}>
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
