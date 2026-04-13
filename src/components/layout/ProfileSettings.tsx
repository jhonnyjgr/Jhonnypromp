"use client";

import React, { useState } from "react";
import { useProfile } from "@/context/ProfileContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  User,
  Lock,
  Camera,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function ProfileSettings({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { profileName, profilePhotoUrl, updateProfile } = useProfile();

  // Username state
  const [newUsername, setNewUsername] = useState("");
  const [usernameLoading, setUsernameLoading] = useState(false);
  const [usernameError, setUsernameError] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Photo state
  const [photoUrl, setPhotoUrl] = useState(profilePhotoUrl);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const handleUsernameChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName) return;
    setUsernameError("");
    setUsernameLoading(true);

    const result = await updateProfile({
      type: "username",
      payload: { newUsername },
    });

    if (result.success) {
      toast.success("Nombre de usuario actualizado correctamente");
      setNewUsername("");
      onOpenChange(false);
    } else {
      setUsernameError(result.error ?? "Error desconocido");
    }
    setUsernameLoading(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName) return;
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("Las contraseñas no coinciden");
      return;
    }

    setPasswordLoading(true);

    const result = await updateProfile({
      type: "password",
      payload: { currentPassword, newPassword },
    });

    if (result.success) {
      toast.success("Contraseña actualizada correctamente");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onOpenChange(false);
    } else {
      setPasswordError(result.error ?? "Error desconocido");
    }
    setPasswordLoading(false);
  };

  const handlePhotoChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName) return;
    setPhotoError("");
    setPhotoLoading(true);

    const result = await updateProfile({
      type: "photo",
      payload: { photoUrl },
    });

    if (result.success) {
      toast.success("Foto de perfil actualizada");
      onOpenChange(false);
    } else {
      setPhotoError(result.error ?? "Error desconocido");
    }
    setPhotoLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-violet-500" />
            Configuración del Perfil
          </DialogTitle>
          <DialogDescription>
            Administra tu cuenta, cambia tu nombre de usuario, contraseña o foto de perfil.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 mt-2">
          {/* Photo Section */}
          <form onSubmit={handlePhotoChange} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-violet-500" />
              <Label className="text-sm font-semibold">Foto de Perfil</Label>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-border bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center shrink-0">
                {profilePhotoUrl ? (
                  <img
                    src={profilePhotoUrl}
                    alt="Foto de perfil"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <span className="text-white font-bold text-lg">
                    {profileName?.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 flex flex-col gap-1.5">
                <Input
                  type="url"
                  placeholder="https://ejemplo.com/foto.jpg"
                  value={photoUrl}
                  onChange={(e) => {
                    setPhotoUrl(e.target.value);
                    if (photoError) setPhotoError("");
                  }}
                  className="text-sm"
                  disabled={photoLoading}
                />
                {photoError && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {photoError}
                  </p>
                )}
                <Button
                  type="submit"
                  size="sm"
                  disabled={photoLoading || photoUrl === profilePhotoUrl}
                  className="w-fit"
                >
                  {photoLoading ? (
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  ) : (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  Guardar Foto
                </Button>
              </div>
            </div>
          </form>

          <Separator />

          {/* Username Section */}
          <form onSubmit={handleUsernameChange} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-violet-500" />
              <Label className="text-sm font-semibold">Cambiar Nombre de Usuario</Label>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-muted-foreground">
                Usuario actual: <span className="font-medium text-foreground">{profileName}</span>
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="Nuevo nombre de usuario"
                  value={newUsername}
                  onChange={(e) => {
                    setNewUsername(e.target.value);
                    if (usernameError) setUsernameError("");
                  }}
                  className="text-sm flex-1"
                  disabled={usernameLoading}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={usernameLoading || !newUsername.trim() || newUsername.trim().toLowerCase() === profileName?.toLowerCase()}
                >
                  {usernameLoading ? (
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  ) : (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  Guardar
                </Button>
              </div>
              {usernameError && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {usernameError}
                </p>
              )}
            </div>
          </form>

          <Separator />

          {/* Password Section */}
          <form onSubmit={handlePasswordChange} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-violet-500" />
              <Label className="text-sm font-semibold">Cambiar Contraseña</Label>
            </div>
            <div className="flex flex-col gap-2">
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  placeholder="Contraseña actual"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  className="text-sm pr-10"
                  disabled={passwordLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  placeholder="Nueva contraseña"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  className="text-sm pr-10"
                  disabled={passwordLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <Input
                type="password"
                placeholder="Confirmar nueva contraseña"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (passwordError) setPasswordError("");
                }}
                className="text-sm"
                disabled={passwordLoading}
              />
              {passwordError && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {passwordError}
                </p>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                className="w-fit"
              >
                {passwordLoading ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Check className="w-3 h-3 mr-1" />
                )}
                Cambiar Contraseña
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
