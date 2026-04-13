"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  LogIn,
  UserPlus,
  LogOut,
  Moon,
  Sun,
  Sparkles,
} from "lucide-react";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const { currentPage, navigate } = useNavigation();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { page: "home" as const, label: "Inicio", icon: Home },
    ...(user
      ? [
          { page: "my-prompts" as const, label: "Mis Prompts", icon: BookOpen },
          { page: "community" as const, label: "Comunidad", icon: Users },
        ]
      : [
          { page: "community" as const, label: "Comunidad", icon: Users },
        ]),
  ];

  const handleNav = (page: typeof currentPage) => {
    navigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => handleNav("home")}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-amber-500 flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-sm">365</span>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center">
                <Sparkles className="w-2 h-2 text-amber-900" />
              </div>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-bold gradient-text">
                Jhonny Prompt
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground tracking-wider uppercase">
                365
              </span>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  onClick={() => handleNav(item.page)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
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
              className="rounded-lg"
            >
              <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Cambiar tema</span>
            </Button>

            {loading ? null : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 px-2"
                  >
                    <Avatar className="w-8 h-8 bg-gradient-to-br from-violet-500 to-amber-500">
                      <AvatarFallback className="text-white text-xs font-bold bg-gradient-to-br from-violet-500 to-amber-500">
                        {user.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium">
                      {user.username}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onClick={() => handleNav("my-prompts")}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Mis Prompts
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNav("community")}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Comunidad
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={() => handleNav("login")}
                  className="text-sm"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Iniciar sesión
                </Button>
                <Button
                  onClick={() => handleNav("register")}
                  className="bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 text-white text-sm shadow-md"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Registrarse
                </Button>
              </div>
            )}

            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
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
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        {item.label}
                      </button>
                    );
                  })}
                  {!user && (
                    <>
                      <div className="border-t border-border pt-4">
                        <button
                          onClick={() => handleNav("login")}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent w-full"
                        >
                          <LogIn className="w-5 h-5" />
                          Iniciar sesión
                        </button>
                        <button
                          onClick={() => handleNav("register")}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 w-full mt-1"
                        >
                          <UserPlus className="w-5 h-5" />
                          Registrarse
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  );
}
