"use client";

import React, { useEffect, useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Monitor,
  Moon,
  Palette,
  Shield,
  ShieldAlert,
  Sun,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PasswordStrengthMeter } from "@/components/auth/password-strength";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { changePasswordSchema, profileSchema } from "@/schemas";
import apiInstance from "@/utils/apiInstance";
import {
  fileToOptimizedPngDataUrl,
  getShortDomainDisplay,
} from "@/utils/iconHelpers";

export function AccountSettings() {
  const { user, setUser, logout } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const [avatarData, setAvatarData] = useState<string>(user?.avatar || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [resendingVerify, setResendingVerify] = useState(false);
  const [devVerifyUrl, setDevVerifyUrl] = useState<string>("");

  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
    },
  });

  const passwordForm = useForm<z.infer<typeof changePasswordSchema>>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || "",
        email: user.email || "",
      });
      setAvatarData(user.avatar || "");
    }
  }, [user, profileForm]);

  const watchedNewPassword = passwordForm.watch("newPassword");

  const initials = (user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("");

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await fileToOptimizedPngDataUrl(file, 256);
      setAvatarData(optimized);
      toast({
        title: "Avatar ready",
        description: 'Click "Save profile" to persist your new photo.',
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Invalid image",
        description:
          err instanceof Error ? err.message : "Could not load image.",
      });
    }
  };

  const onSaveProfile = async (values: z.infer<typeof profileSchema>) => {
    setSavingProfile(true);
    try {
      const res = await apiInstance.put("/auth/profile", {
        name: values.name,
        email: values.email,
        avatar: avatarData,
      });
      if (res.data?.user) {
        setUser(res.data.user);
      }
      if (res.data?.devVerificationUrl) {
        setDevVerifyUrl(res.data.devVerificationUrl);
      }
      toast({
        title: "Profile saved",
        description: res.data?.message || "Your profile has been updated.",
      });
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.message || "Failed to update profile."
          : "Failed to update profile.";
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setResendingVerify(true);
    try {
      const res = await apiInstance.post("/auth/resend-verification");
      if (res.data?.devVerificationUrl) {
        setDevVerifyUrl(res.data.devVerificationUrl);
      }
      toast({
        title: res.data?.emailSent
          ? "Verification email sent"
          : "Verification link ready",
        description: res.data?.message || "Check your inbox.",
      });
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.message || "Could not send verification email."
          : "Could not send verification email.";
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setResendingVerify(false);
    }
  };

  const onChangePassword = async (
    values: z.infer<typeof changePasswordSchema>
  ) => {
    setSavingPassword(true);
    try {
      const res = await apiInstance.put("/auth/change-password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      if (res.data?.user) {
        setUser(res.data.user);
      }
      passwordForm.reset();
      toast({
        title: "Password updated",
        description: "Your password has been changed and other sessions invalidated.",
      });
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.message || "Failed to update password."
          : "Failed to update password.";
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      toast({
        variant: "destructive",
        title: "Confirmation required",
        description: 'Please type "DELETE" to confirm.',
      });
      return;
    }

    setDeletingAccount(true);
    try {
      await apiInstance.delete("/auth/account", {
        data: { password: deletePassword },
      });
      await logout();
      toast({
        title: "Account deleted",
        description: "Your account and all shortened links have been removed.",
      });
      router.push("/");
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.message || "Could not delete account."
          : "Could not delete account.";
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setDeletingAccount(false);
    }
  };

  const shortDomain = getShortDomainDisplay().replace(/\/$/, "");

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your profile, security credentials, appearance, and workspace preferences.
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="profile" className="gap-2">
            <UserIcon className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="preferences" className="gap-2">
            <Palette className="h-4 w-4" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* PROFILE TAB */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your display name, profile avatar, and email address.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row items-center gap-5 pb-4 border-b">
                  <Avatar className="h-20 w-20 rounded-2xl border">
                    <AvatarImage
                      src={avatarData || undefined}
                      alt={user?.name || "Profile"}
                    />
                    <AvatarFallback className="rounded-2xl text-xl font-semibold bg-primary/10 text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="space-y-2 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <Label
                        htmlFor="avatar-file-input"
                        className="inline-flex items-center gap-2 cursor-pointer rounded-md border bg-background px-3.5 py-2 text-sm font-medium hover:bg-accent transition-colors"
                      >
                        <Camera className="h-4 w-4" />
                        Upload photo
                      </Label>
                      <Input
                        id="avatar-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                      {avatarData && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setAvatarData("")}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      PNG, JPG, WebP, or GIF. Automatically optimized for fast loading.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="settings-name">Full name</Label>
                    <Input
                      id="settings-name"
                      {...profileForm.register("name")}
                      disabled={savingProfile}
                    />
                    {profileForm.formState.errors.name && (
                      <p className="text-xs text-destructive">
                        {profileForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="settings-email">Email address</Label>
                      {user?.isEmailVerified ? (
                        <Badge
                          variant="secondary"
                          className="gap-1 text-emerald-700 dark:text-emerald-300 bg-emerald-500/10"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="gap-1 text-amber-700 dark:text-amber-300 bg-amber-500/10"
                        >
                          <ShieldAlert className="h-3 w-3" />
                          Unverified
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        id="settings-email"
                        type="email"
                        {...profileForm.register("email")}
                        disabled={savingProfile}
                      />
                      {!user?.isEmailVerified && (
                        <Button
                          type="button"
                          variant="outline"
                          disabled={resendingVerify}
                          onClick={handleResendVerification}
                          className="shrink-0"
                        >
                          {resendingVerify ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Verify"
                          )}
                        </Button>
                      )}
                    </div>
                    {profileForm.formState.errors.email && (
                      <p className="text-xs text-destructive">
                        {profileForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                {devVerifyUrl && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs flex items-center justify-between gap-2">
                    <span>Dev verification link:</span>
                    <a
                      href={devVerifyUrl}
                      className="inline-flex items-center gap-1 font-medium text-primary underline"
                    >
                      Verify now <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button type="submit" disabled={savingProfile}>
                    {savingProfile ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving…
                      </>
                    ) : (
                      "Save profile"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SECURITY TAB */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" />
                {user?.hasPassword ? "Change Password" : "Set Account Password"}
              </CardTitle>
              <CardDescription>
                {user?.hasPassword
                  ? "Updating your password signs out older sessions on other devices."
                  : "You signed in with Google. Add a password to also sign in with email and password."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="space-y-4 max-w-lg"
              >
                {user?.hasPassword && (
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current password</Label>
                    <Input
                      id="current-password"
                      type={showPasswords ? "text" : "password"}
                      autoComplete="current-password"
                      disabled={savingPassword}
                      {...passwordForm.register("currentPassword")}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="new-password">New password</Label>
                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                      {showPasswords ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Show
                        </>
                      )}
                    </button>
                  </div>
                  <Input
                    id="new-password"
                    type={showPasswords ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={savingPassword}
                    {...passwordForm.register("newPassword")}
                  />
                  <PasswordStrengthMeter password={watchedNewPassword || ""} />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-new-password">
                    Confirm new password
                  </Label>
                  <Input
                    id="confirm-new-password"
                    type={showPasswords ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={savingPassword}
                    {...passwordForm.register("confirmPassword")}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button type="submit" disabled={savingPassword}>
                  {savingPassword ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating…
                    </>
                  ) : user?.hasPassword ? (
                    "Update password"
                  ) : (
                    "Set password"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account Overview</CardTitle>
              <CardDescription>
                Authentication method and recent session details.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Sign-in method</p>
                <p className="font-medium mt-1 capitalize">
                  {user?.provider === "both"
                    ? "Email & Google"
                    : user?.provider === "google"
                    ? "Google OAuth"
                    : "Email & Password"}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Member since</p>
                <p className="font-medium mt-1">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "—"}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Last sign-in</p>
                <p className="font-medium mt-1">
                  {user?.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleString()
                    : "Current session"}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PREFERENCES & DANGER ZONE TAB */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Choose how Shorten looks across your workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 max-w-md">
                {[
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                  { id: "system", label: "System", icon: Monitor },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${
                      theme === opt.id
                        ? "border-primary bg-primary/5 text-primary ring-1 ring-primary"
                        : "hover:bg-accent"
                    }`}
                  >
                    <opt.icon className="h-5 w-5" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Redirect Domain & Geolocation</CardTitle>
              <CardDescription>
                Active workspace link-shortening infrastructure.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Short link domain</p>
                <p className="font-mono font-medium mt-1">{shortDomain}</p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">
                  Geolocation provider
                </p>
                <p className="font-medium mt-1">ip-api.com JSON API</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/40">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Permanently delete your account, all shortened links, QR codes,
                and click analytics. This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                Delete my account
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">
              Delete your account permanently?
            </DialogTitle>
            <DialogDescription>
              All of your links will immediately stop redirecting and all click
              analytics will be permanently erased.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {user?.hasPassword && (
              <div className="space-y-1.5">
                <Label htmlFor="delete-account-password">
                  Confirm your password
                </Label>
                <Input
                  id="delete-account-password"
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="delete-confirm-word">
                Type <strong>DELETE</strong> to confirm
              </Label>
              <Input
                id="delete-confirm-word"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deletingAccount}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deletingAccount || deleteConfirmText !== "DELETE"}
            >
              {deletingAccount ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Permanently delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
