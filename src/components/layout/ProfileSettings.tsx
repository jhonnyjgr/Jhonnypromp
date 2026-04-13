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
  Crown,
  Shield,
  ImagePlus,
  KeyRound,
  Users,
  Pencil,
  Gem,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

interface VipUser {
  username: string;
  plainPassword: string;
  displayName: string;
  profilePhotoUrl: string;
  isVip: boolean;
  canEditCommunity: boolean;
  canEditVipZone: boolean;
  vipExpiryDate: string;
  vipRemainingDays: number;
  createdAt: string;
}

export default function ProfileSettings({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { profileName, profilePhotoUrl, updateProfile, clearProfile, isVip, setVip } = useProfile();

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

  // VIP Zone state
  const [showVipDialog, setShowVipDialog] = useState(false);
  const [vipPassword, setVipPassword] = useState("");
  const [vipLoading, setVipLoading] = useState(false);
  const [vipError, setVipError] = useState("");
  const [showVipPwd, setShowVipPwd] = useState(false);
  const [vipUsers, setVipUsers] = useState<VipUser[]>([]);
  const [vipUsersLoading, setVipUsersLoading] = useState(false);
  const [vipLoggedIn, setVipLoggedIn] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<string | null>(null);
  const [editingPhotoUrl, setEditingPhotoUrl] = useState("");
  const [editingPassword, setEditingPassword] = useState<string | null>(null);
  const [editingNewPassword, setEditingNewPassword] = useState("");
  const [adminActionLoading, setAdminActionLoading] = useState(false);
  const [deleteUserConfirm, setDeleteUserConfirm] = useState<string | null>(null);
  // VIP Duration state
  const [editingVipDays, setEditingVipDays] = useState<string | null>(null);
  const [vipDaysInput, setVipDaysInput] = useState("");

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
      setPasswordError("Las contrasenas no coinciden");
      return;
    }

    setPasswordLoading(true);

    const result = await updateProfile({
      type: "password",
      payload: { currentPassword, newPassword },
    });

    if (result.success) {
      toast.success("Contrasena actualizada correctamente");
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
      setDeleteError("Debes ingresar tu contrasena para eliminar la cuenta");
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
      setDeleteError("Error de red. Intenta de nuevo.");
    }
    setDeleteLoading(false);
  };

  const handleVipLogin = async () => {
    setVipError("");
    if (!vipPassword) {
      setVipError("Ingresa la contrasena VIP");
      return;
    }
    setVipLoading(true);
    try {
      const res = await fetch("/api/auth/vip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: vipPassword, username: profileName }),
      });
      const data = await res.json();
      if (res.ok) {
        setVipLoggedIn(true);
        setVipPassword("");
        setVip(profileName ? true : false);
        await loadVipUsers();
        toast.success("Acceso VIP concedido. Emblema VIP activado.");
      } else {
        setVipError(data.error ?? "Contrasena incorrecta");
      }
    } catch {
      setVipError("Error de red");
    }
    setVipLoading(false);
  };

  const loadVipUsers = async () => {
    setVipUsersLoading(true);
    try {
      const res = await fetch("/api/auth/vip");
      if (res.ok) {
        const data = await res.json();
        setVipUsers(data.users);
      }
    } catch { /* ignore */ }
    setVipUsersLoading(false);
  };

  const handleVipOpen = () => {
    setShowVipDialog(true);
    setVipLoggedIn(false);
    setVipPassword("");
    setVipError("");
    setEditingPhoto(null);
    setEditingPassword(null);
    setDeleteUserConfirm(null);
    setEditingVipDays(null);
    setVipDaysInput("");
  };

  const handleVipClose = () => {
    setShowVipDialog(false);
    setVipLoggedIn(false);
    setVipPassword("");
    setVipUsers([]);
  };

  const handleAdminDeleteUser = async (username: string) => {
    setAdminActionLoading(true);
    try {
      const res = await fetch(`/api/auth/vip/users/${encodeURIComponent(username)}`, { method: "DELETE" });
      if (res.ok) {
        toast.success(`Usuario "${username}" eliminado`);
        setDeleteUserConfirm(null);
        await loadVipUsers();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al eliminar");
      }
    } catch {
      toast.error("Error de red");
    }
    setAdminActionLoading(false);
  };

  const handleAdminSetPhoto = async (username: string) => {
    if (!editingPhotoUrl.trim()) {
      setEditingPhoto(null);
      return;
    }
    setAdminActionLoading(true);
    try {
      const res = await fetch(`/api/auth/vip/users/${encodeURIComponent(username)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setPhoto", photoUrl: editingPhotoUrl }),
      });
      if (res.ok) {
        toast.success(`Foto actualizada para "${username}"`);
        setEditingPhoto(null);
        setEditingPhotoUrl("");
        await loadVipUsers();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al actualizar foto");
      }
    } catch {
      toast.error("Error de red");
    }
    setAdminActionLoading(false);
  };

  const handleAdminSetPassword = async (username: string) => {
    if (!editingNewPassword || editingNewPassword.length < 4) {
      toast.error("La contrasena debe tener al menos 4 caracteres");
      return;
    }
    setAdminActionLoading(true);
    try {
      const res = await fetch(`/api/auth/vip/users/${encodeURIComponent(username)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setPassword", newPassword: editingNewPassword }),
      });
      if (res.ok) {
        toast.success(`Contrasena actualizada para "${username}"`);
        setEditingPassword(null);
        setEditingNewPassword("");
        await loadVipUsers();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al cambiar contrasena");
      }
    } catch {
      toast.error("Error de red");
    }
    setAdminActionLoading(false);
  };

  const handleToggleVip = async (username: string, currentVip: boolean) => {
    setAdminActionLoading(true);
    try {
      const res = await fetch(`/api/auth/vip/users/${encodeURIComponent(username)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setVip", isVip: !currentVip }),
      });
      if (res.ok) {
        toast.success(currentVip ? `VIP quitado a "${username}"` : `VIP permanente otorgado a "${username}"`);
        await loadVipUsers();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al cambiar estado VIP");
      }
    } catch {
      toast.error("Error de red");
    }
    setAdminActionLoading(false);
  };

  const handleSetVipDuration = async (username: string) => {
    const days = parseInt(vipDaysInput, 10);
    if (!days || days < 1) {
      toast.error("Ingresa un numero de dias valido (minimo 1)");
      return;
    }
    if (days > 3650) {
      toast.error("Maximo 3650 dias (10 anos)");
      return;
    }
    setAdminActionLoading(true);
    try {
      const res = await fetch(`/api/auth/vip/users/${encodeURIComponent(username)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setVipDuration", days }),
      });
      if (res.ok) {
        const data = await res.json();
        const expiryDate = data.expiryDate ? new Date(data.expiryDate).toLocaleDateString("es-DO") : "";
        toast.success(`VIP otorgado a "${username}" por ${days} dia${days > 1 ? "s" : ""}. Expira: ${expiryDate}`);
        setEditingVipDays(null);
        setVipDaysInput("");
        await loadVipUsers();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al otorgar VIP");
      }
    } catch {
      toast.error("Error de red");
    }
    setAdminActionLoading(false);
  };

  const handleToggleEditPermission = async (username: string, permission: "community" | "vipZone", currentValue: boolean) => {
    setAdminActionLoading(true);
    try {
      // Get current user data to preserve existing permissions
      const currentUser = vipUsers.find((u) => u.username === username);
      const body: Record<string, unknown> = {
        action: "setEditPermissions",
        canEditCommunity: permission === "community" ? !currentValue : (currentUser?.canEditCommunity ?? false),
        canEditVipZone: permission === "vipZone" ? !currentValue : (currentUser?.canEditVipZone ?? false),
      };
      const res = await fetch(`/api/auth/vip/users/${encodeURIComponent(username)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const label = permission === "community" ? "edicion en la comunidad" : "edicion en Zona VIP";
        toast.success(currentValue ? `Permiso de ${label} quitado a "${username}"` : `Permiso de ${label} otorgado a "${username}"`);
        await loadVipUsers();
      } else {
        const data = await res.json();
        toast.error(data.error ?? "Error al cambiar permisos");
      }
    } catch {
      toast.error("Error de red");
    }
    setAdminActionLoading(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-violet-500" />
              Configuracion del Perfil
            </DialogTitle>
            <DialogDescription>
              Administra tu cuenta, cambia tu nombre de usuario, contrasena o foto de perfil.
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
                <Label className="text-sm font-semibold">Cambiar Contrasena</Label>
              </div>
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Input
                    type={showCurrent ? "text" : "password"}
                    placeholder="Contrasena actual"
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
                    placeholder="Nueva contrasena"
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
                  placeholder="Confirmar nueva contrasena"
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
                  Cambiar Contrasena
                </Button>
              </div>
            </form>

            <Separator />

            {/* VIP Zone Button */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <Label className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                  Zona VIP
                </Label>
                {isVip && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-[10px] font-bold text-white shadow-sm">
                    <Crown className="w-3 h-3" />
                    VIP
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Accede al panel de administracion VIP para gestionar usuarios y obtener tu emblema VIP.
              </p>
              <Button
                onClick={handleVipOpen}
                className="w-fit bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-black font-semibold shadow-md"
              >
                <Shield className="w-4 h-4 mr-2" />
                Ingresar a Zona VIP
              </Button>
            </div>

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
                Si eliminas tu cuenta, perderas permanentemente todos tus prompts, mensajes y datos de perfil. Esta accion no se puede deshacer.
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
              Esta accion no se puede deshacer.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <p className="text-sm font-medium text-destructive">
                Al eliminar tu cuenta se eliminara:
              </p>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1.5">
                <li className="flex items-start gap-2">
                  <span className="text-destructive mt-0.5">-</span>
                  Todos tus prompts creados (tanto privados como publicos)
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
                Esta accion es irreversible.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-medium">
                Ingresa tu contrasena para confirmar
              </Label>
              <div className="relative">
                <Input
                  type={showDeletePwd ? "text" : "password"}
                  placeholder="Tu contrasena"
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
              Si, Eliminar Mi Cuenta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* VIP Zone Dialog */}
      <Dialog open={showVipDialog} onOpenChange={(open) => {
        if (!open) handleVipClose();
      }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              Zona VIP
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-[10px] font-bold text-white">
                <Shield className="w-3 h-3" />
                Admin
              </span>
            </DialogTitle>
            <DialogDescription>
              Panel de administracion de usuarios
            </DialogDescription>
          </DialogHeader>

          {!vipLoggedIn ? (
            /* VIP Login */
            <div className="flex flex-col gap-4 py-4">
              <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/20 p-5 text-center">
                <Shield className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                  Acceso exclusivo de administracion
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Ingresa la contrasena VIP para acceder al panel
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium">Contrasena VIP</Label>
                <div className="relative">
                  <Input
                    type={showVipPwd ? "text" : "password"}
                    placeholder="Contrasena de acceso VIP"
                    value={vipPassword}
                    onChange={(e) => {
                      setVipPassword(e.target.value);
                      if (vipError) setVipError("");
                    }}
                    className="text-sm pr-10"
                    disabled={vipLoading}
                    onKeyDown={(e) => { if (e.key === "Enter") handleVipLogin(); }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowVipPwd(!showVipPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showVipPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {vipError && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {vipError}
                  </p>
                )}
              </div>
              <Button
                onClick={handleVipLogin}
                disabled={vipLoading || !vipPassword}
                className="bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-black font-semibold"
              >
                {vipLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Crown className="w-4 h-4 mr-2" />
                )}
                Ingresar
              </Button>
            </div>
          ) : (
            /* VIP Admin Panel */
            <div className="flex-1 overflow-y-auto -mx-6 px-6">
              <div className="flex items-center justify-between py-3 sticky top-0 bg-background z-10 border-b border-border/50 mb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-semibold">
                    Usuarios registrados ({vipUsers.length})
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadVipUsers}
                  disabled={vipUsersLoading}
                  className="h-7 text-xs"
                >
                  {vipUsersLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Actualizar"}
                </Button>
              </div>

              {vipUsersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                </div>
              ) : vipUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-12">No hay usuarios registrados</p>
              ) : (
                <div className="flex flex-col gap-2 pb-4">
                  {vipUsers.map((user) => (
                    <div
                      key={user.username}
                      className="rounded-xl border border-border/50 p-3 hover:border-amber-300 dark:hover:border-amber-700 transition-colors"
                    >
                      {/* Row 1: Avatar + User Info */}
                      <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-border bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center shrink-0">
                          {user.profilePhotoUrl ? (
                            <img
                              src={user.profilePhotoUrl}
                              alt={user.username}
                              className="w-full h-full object-cover"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          ) : (
                            <span className="text-white text-xs font-bold">
                              {user.username.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold truncate">{user.username}</p>
                            {user.isVip && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-[9px] font-bold text-white">
                                <Crown className="w-2.5 h-2.5" />
                                VIP
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            Clave: <span className="font-mono font-medium text-foreground">{user.plainPassword || "****"}</span>
                          </p>
                          {/* VIP expiry info */}
                          {user.isVip && user.vipExpiryDate && (
                            <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" />
                              {user.vipRemainingDays > 0
                                ? `${user.vipRemainingDays} dia${user.vipRemainingDays > 1 ? "s" : ""} restante${user.vipRemainingDays > 1 ? "s" : ""} (expira: ${new Date(user.vipExpiryDate).toLocaleDateString("es-DO")})`
                                : "Expirado"}
                            </p>
                          )}
                          {user.isVip && !user.vipExpiryDate && (
                            <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <Crown className="w-2.5 h-2.5" />
                              VIP permanente (sin fecha de expiracion)
                            </p>
                          )}
                          {/* Permissions badges */}
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {user.canEditCommunity && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-400 text-[9px] font-semibold">
                                <Pencil className="w-2 h-2" />
                                Edit. Comunidad
                              </span>
                            )}
                            {user.canEditVipZone && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-semibold">
                                <Gem className="w-2 h-2" />
                                Edit. VIP
                              </span>
                            )}
                            {!user.canEditCommunity && !user.canEditVipZone && (
                              <span className="text-[9px] text-muted-foreground/60">Sin permisos de edicion</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row 2: Action buttons */}
                      <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border/40">
                        <span className="text-[9px] text-muted-foreground/50 font-medium mr-1">Acciones:</span>
                        {/* Set VIP Duration */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] gap-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                          onClick={() => {
                            setEditingVipDays(user.username);
                            setVipDaysInput(user.isVip && user.vipExpiryDate ? String(user.vipRemainingDays) : "30");
                          }}
                          title="Asignar duracion VIP"
                          disabled={adminActionLoading}
                        >
                          <Clock className="w-3 h-3" />
                          VIP
                        </Button>
                        {/* Remove VIP (only if VIP) */}
                        {user.isVip && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-[10px] gap-1 text-destructive hover:bg-destructive/10"
                            onClick={() => handleToggleVip(user.username, true)}
                            title="Quitar VIP"
                            disabled={adminActionLoading}
                          >
                            <Crown className="w-3 h-3" />
                            Quitar
                          </Button>
                        )}
                        <div className="w-px h-4 bg-border/60 mx-0.5" />
                        {/* Toggle Edit Community Permission */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-6 px-2 text-[10px] gap-1 ${user.canEditCommunity ? "text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/20" : "text-muted-foreground hover:text-violet-500"}`}
                          onClick={() => handleToggleEditPermission(user.username, "community", user.canEditCommunity)}
                          title={user.canEditCommunity ? "Quitar permiso edicion comunidad" : "Otorgar permiso edicion comunidad"}
                          disabled={adminActionLoading}
                        >
                          <Pencil className="w-3 h-3" />
                          Comunidad
                        </Button>
                        {/* Toggle Edit VIP Zone Permission */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-6 px-2 text-[10px] gap-1 ${user.canEditVipZone ? "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20" : "text-muted-foreground hover:text-emerald-500"}`}
                          onClick={() => handleToggleEditPermission(user.username, "vipZone", user.canEditVipZone)}
                          title={user.canEditVipZone ? "Quitar permiso edicion Zona VIP" : "Otorgar permiso edicion Zona VIP"}
                          disabled={adminActionLoading}
                        >
                          <Gem className="w-3 h-3" />
                          Zona VIP
                        </Button>
                        <div className="w-px h-4 bg-border/60 mx-0.5" />
                        {/* Change Photo */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] gap-1 text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setEditingPhoto(user.username);
                            setEditingPhotoUrl(user.profilePhotoUrl);
                          }}
                          title="Cambiar foto"
                          disabled={adminActionLoading}
                        >
                          <ImagePlus className="w-3 h-3" />
                          Foto
                        </Button>
                        {/* Change Password */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] gap-1 text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setEditingPassword(user.username);
                            setEditingNewPassword("");
                          }}
                          title="Cambiar contrasena"
                          disabled={adminActionLoading}
                        >
                          <KeyRound className="w-3 h-3" />
                          Clave
                        </Button>
                        {/* Delete User */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] gap-1 text-destructive hover:bg-destructive/10 ml-auto"
                          onClick={() => setDeleteUserConfirm(user.username)}
                          title="Eliminar usuario"
                          disabled={adminActionLoading}
                        >
                          <Trash2 className="w-3 h-3" />
                          Eliminar
                        </Button>
                      </div>

                      {/* Inline: Set VIP Duration */}
                      {editingVipDays === user.username && (
                        <div className="mt-2 pt-2 border-t border-amber-300/30 bg-amber-50/50 dark:bg-amber-950/10 rounded-lg p-2 flex flex-col gap-2">
                          <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {user.isVip
                              ? `Renovar/Modificar VIP para "${user.username}"`
                              : `Activar VIP para "${user.username}"`
                            }
                          </p>
                          <div className="flex gap-2 items-center">
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                min="1"
                                max="3650"
                                placeholder="Dias"
                                value={vipDaysInput}
                                onChange={(e) => setVipDaysInput(e.target.value)}
                                className="text-xs h-8 w-20"
                                disabled={adminActionLoading}
                              />
                              <span className="text-[11px] text-muted-foreground whitespace-nowrap">dias</span>
                            </div>
                            <div className="flex gap-1 ml-auto">
                              <Button
                                size="sm"
                                className="h-8 text-xs bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-black font-semibold"
                                onClick={() => handleSetVipDuration(user.username)}
                                disabled={adminActionLoading || !vipDaysInput || parseInt(vipDaysInput, 10) < 1}
                              >
                                <Check className="w-3 h-3 mr-1" />
                                Activar
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 text-xs"
                                onClick={() => { setEditingVipDays(null); setVipDaysInput(""); }}
                              >
                                X
                              </Button>
                            </div>
                          </div>
                          {/* Quick-select buttons */}
                          <div className="flex gap-1 flex-wrap">
                            {[1, 7, 15, 30, 60, 90, 180, 365].map((d) => (
                              <button
                                key={d}
                                type="button"
                                onClick={() => setVipDaysInput(String(d))}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                                  vipDaysInput === String(d)
                                    ? "bg-amber-500 text-white border-amber-500"
                                    : "bg-background text-muted-foreground border-border hover:border-amber-400 hover:text-amber-600"
                                }`}
                              >
                                {d}d
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Inline: Set Photo */}
                      {editingPhoto === user.username && (
                        <div className="mt-2 pt-2 border-t border-border/50 flex flex-col gap-2">
                          <p className="text-[11px] font-medium text-muted-foreground">Cambiar foto de perfil:</p>
                          <div className="flex gap-2">
                            <Input
                              placeholder="URL de la foto..."
                              value={editingPhotoUrl}
                              onChange={(e) => setEditingPhotoUrl(e.target.value)}
                              className="text-xs h-8"
                              disabled={adminActionLoading}
                            />
                            <Button
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => handleAdminSetPhoto(user.username)}
                              disabled={adminActionLoading}
                            >
                              <Check className="w-3 h-3 mr-1" />
                              Guardar
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => { setEditingPhoto(null); setEditingPhotoUrl(""); }}
                            >
                              X
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Inline: Set Password */}
                      {editingPassword === user.username && (
                        <div className="mt-2 pt-2 border-t border-border/50 flex flex-col gap-2">
                          <p className="text-[11px] font-medium text-muted-foreground">Cambiar contrasena:</p>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Nueva contrasena..."
                              value={editingNewPassword}
                              onChange={(e) => setEditingNewPassword(e.target.value)}
                              className="text-xs h-8"
                              disabled={adminActionLoading}
                            />
                            <Button
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => handleAdminSetPassword(user.username)}
                              disabled={adminActionLoading || !editingNewPassword}
                            >
                              <Check className="w-3 h-3 mr-1" />
                              Guardar
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => { setEditingPassword(null); setEditingNewPassword(""); }}
                            >
                              X
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Inline: Delete Confirm */}
                      {deleteUserConfirm === user.username && (
                        <div className="mt-2 pt-2 border-t border-destructive/30 bg-destructive/5 rounded-lg p-2 flex items-center justify-between">
                          <p className="text-[11px] text-destructive font-medium">
                            Eliminar a @{user.username}?
                          </p>
                          <div className="flex gap-1">
                            <Button
                              variant="destructive"
                              size="sm"
                              className="h-7 text-[11px] px-2"
                              onClick={() => handleAdminDeleteUser(user.username)}
                              disabled={adminActionLoading}
                            >
                              {adminActionLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Si"}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-[11px] px-2"
                              onClick={() => setDeleteUserConfirm(null)}
                            >
                              No
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
