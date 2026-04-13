"use client";

import React from "react";
import { ProfileProvider } from "@/context/ProfileContext";
import { NavigationProvider } from "@/context/NavigationContext";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileProvider>
      <NavigationProvider>{children}</NavigationProvider>
    </ProfileProvider>
  );
}
