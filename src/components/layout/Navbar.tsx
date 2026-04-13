"use client";

import React, { useState } from "react";
import { useProfile } from "@/context/ProfileContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "next-themes";
import {
  Menu,
  Home,
  BookOpen,
  Users,
  Moon,
  Sun,
  Sparkles,
  User,
  PenLine,
  Zap,
  LogOut,
  Settings,
  Crown,
} from "lucide-react";
import ChatPanel from "./ChatPanel";
import ProfileSettings from "./ProfileSettings";

export default function Navbar() {
  const { profileName, profilePhotoUrl, clearProfile, isVip } = useProfile();
  const { currentPage, navigate } = useNavigation();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const navItems = [
    { page: "home" as const, label: "Inicio", icon: Home },
    { page: "my-prompts" as const, label: "Mis Prompts", icon: BookOpen },
    { page: "community" as const, label: "Comunidad", icon: Users },
  ];

  const handleNav = (page: typeof currentPage) => {
    navigate(page);
    setMobileOpen(false);
  };

  const handleClearProfile = () => {
    clearProfile();
    navigate("home");
  };

  return (
    <>
      <header className="sticky top-0 z-50 glass border-b border-border/30">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => handleNav("home")}
              className="flex items-center gap-3 hover:opacity-80 transition-all duration-300 group"
            >
              {/* Logo badge with glow */}
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-br from-violet-500 to-amber-400 rounded-xl opacity-40 group-hover:opacity-60 blur-[2px] transition-opacity" />
                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-violet-500 to-amber-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <span className="text-white font-black text-sm tracking-tight">365</span>
                  <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center shadow-sm">
                    <Sparkles className="w-2 h-2 text-amber-900" />
                  </div>
                </div>
              </div>
              {/* Brand text */}
              <div className="flex flex-col leading-none">
                <span className="text-xl font-extrabold tracking-tight gradient-text shine-text">
                  Jhonny Prompt
                </span>
                <span className="text-[10px] font-bold text-muted-foreground/70 tracking-[0.2em] uppercase mt-0.5">
                  365
                </span>
              </div>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.page || (item.page === "my-prompts" && currentPage === "prompt-editor");
                return (
                  <button
                    key={item.page}
                    onClick={() => handleNav(item.page)}
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                    }`}
                  >
                    {isActive && (
                      <div className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/15" />
                    )}
                    <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                    {item.label}
                    {item.page === "community" && (
                      <Zap className="w-3 h-3 text-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Theme toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="rounded-xl hover:bg-accent/50"
              >
                <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Cambiar tema</span>
              </Button>

              {/* Chat (only for logged in users) */}
              {profileName && <ChatPanel />}

              {/* Profile dropdown */}
              {profileName ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="flex items-center gap-2 px-2 rounded-xl hover:bg-accent/50"
                    >
                      <Avatar className="w-8 h-8 ring-2 ring-violet-500/30 ring-offset-1 ring-offset-background">
                        {profilePhotoUrl ? (
                          <AvatarImage
                            src={profilePhotoUrl}
                            alt={profileName}
                            className="object-cover"
                          />
                        ) : null}
                        <AvatarFallback className="text-white text-xs font-bold bg-gradient-to-br from-violet-500 to-amber-500">
                          {profileName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:inline text-sm font-medium">
                        {profileName}
                      </span>
                      {isVip && (
                        <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => handleNav("my-prompts")}>
                      <BookOpen className="w-4 h-4 mr-2" />
                      Mis Prompts
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNav("community")}>
                      <Users className="w-4 h-4 mr-2" />
                      Comunidad
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
                      <Settings className="w-4 h-4 mr-2" />
                      Configuración
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleClearProfile}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Cerrar Sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => handleNav("my-prompts")}
                  className="text-sm rounded-xl"
                >
                  <PenLine className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Crear Prompt</span>
                </Button>
              )}

              {/* Mobile menu */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon" className="rounded-xl">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <div className="flex flex-col gap-4 mt-8">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPage === item.page;
                      return (
                        <button
                          key={item.page}
                          onClick={() => handleNav(item.page)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? "bg-primary/10 text-primary border border-primary/15"
                              : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          {item.label}
                        </button>
                      );
                    })}
                    {profileName && (
                      <button
                        onClick={() => {
                          setMobileOpen(false);
                          setSettingsOpen(true);
                        }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all"
                      >
                        <Settings className="w-5 h-5" />
                        Configuración
                      </button>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>
      </header>

      {/* Profile Settings Dialog */}
      {profileName && (
        <ProfileSettings open={settingsOpen} onOpenChange={setSettingsOpen} />
      )}
    </>
  );
}
