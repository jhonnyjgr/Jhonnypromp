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
  DialogFooter,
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
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

export default function ProfileSettings({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { profileName, profilePhotoUrl, updateProfile, clearProfile } = useProfile();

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

  // Delete account state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [showDeletePwd, setShowDeletePwd] = useState(false);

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

  const handleDeleteAccount = async () => {
    if (!profileName) return;
    setDeleteError("");

    if (!deletePassword) {
      setDeleteError("Debes ingresar tu contraseña para eliminar la cuenta");
      return;
    }

    setDeleteLoading(true);
    try {
      const res = await fetch("/api/auth/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: profileName, password: deletePassword }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Cuenta eliminada correctamente");
        setShowDeleteDialog(false);
        setDeletePassword("");
        onOpenChange(false);
        clearProfile();
      } else {
        setDeleteError(data.error ?? "Error al eliminar la cuenta");
      }
    } catch {
      setDeleteError("Error de red. Inténtalo de nuevo.");
    }
    setDeleteLoading(false);
  };

  return (
    <>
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

            <Separator />

            {/* Danger Zone - Delete Account */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-destructive" />
                <Label className="text-sm font-semibold text-destructive">
                  Zona de Peligro
                </Label>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Si eliminas tu cuenta, perderás permanentemente todos tus prompts, mensajes y datos de perfil. Esta acción no se puede deshacer.
              </p>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowDeleteDialog(true)}
                className="w-fit"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Eliminar Mi Cuenta
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={(open) => {
        setShowDeleteDialog(open);
        if (!open) {
          setDeletePassword("");
          setDeleteError("");
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              Eliminar Cuenta Permanentemente
            </DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <p className="text-sm font-medium text-destructive">
                Al eliminar tu cuenta se eliminará:
              </p>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1.5">
                <li className="flex items-start gap-2">
                  <span className="text-destructive mt-0.5">-</span>
                  Todos tus prompts creados (tanto privados como públicos)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive mt-0.5">-</span>
                  Todos tus mensajes y conversaciones
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive mt-0.5">-</span>
                  Tu foto de perfil y configuraciones
                </li>
              </ul>
              <p className="mt-3 text-sm font-semibold text-destructive">
                Esta acción es irreversible.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-medium">
                Ingresa tu contraseña para confirmar
              </Label>
              <div className="relative">
                <Input
                  type={showDeletePwd ? "text" : "password"}
                  placeholder="Tu contraseña"
                  value={deletePassword}
                  onChange={(e) => {
                    setDeletePassword(e.target.value);
                    if (deleteError) setDeleteError("");
                  }}
                  className="text-sm pr-10"
                  disabled={deleteLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowDeletePwd(!showDeletePwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showDeletePwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {deleteError && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {deleteError}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setDeletePassword("");
                setDeleteError("");
              }}
              disabled={deleteLoading}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteLoading || !deletePassword}
            >
              {deleteLoading ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              )}
              Sí, Eliminar Mi Cuenta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
