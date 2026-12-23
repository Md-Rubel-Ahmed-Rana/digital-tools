"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  Upload,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  useChangePasswordMutation,
  useGetLoggedInUserQuery,
  useSetPasswordMutation,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
} from "@/features/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { motion } from "framer-motion";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Only letters, numbers, underscores, dots, and hyphens allowed"
    ),
  phone_number: z.string().trim().max(30).optional(),
  profile_picture: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || v.startsWith("http://") || v.startsWith("https://"),
      "Must be a valid http:// or https:// URL"
    )
    .optional(),
  gender: z.enum(["male", "female", "none"]).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(6, "New password must be at least 6 characters")
      .max(64, "New password must be at most 64 characters"),
    confirm_password: z.string().min(1, "Please confirm your new password"),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

const setPasswordSchema = z
  .object({
    new_password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(64, "Password must be at most 64 characters"),
    confirm_password: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type SetPasswordFormValues = z.infer<typeof setPasswordSchema>;

export function ProfileSettings() {
  const router = useRouter();
  const { t } = useLocale();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { data } = useGetLoggedInUserQuery();
  const user = data?.data;

  const [updateProfile, { isLoading: updatingProfile }] =
    useUpdateProfileMutation();
  const [uploadProfilePicture, { isLoading: uploadingAvatar }] =
    useUploadProfilePictureMutation();
  const [changePassword, { isLoading: changingPassword }] =
    useChangePasswordMutation();
  const [setPassword, { isLoading: settingPassword }] =
    useSetPasswordMutation();

  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const isSocialWithoutPassword = Boolean(
    user && user.auth_provider !== "email" && !user.has_password
  );

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      username: "",
      phone_number: "",
      profile_picture: "",
      gender: "none",
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || "",
        username: user.username || "",
        phone_number: user.phone_number || "",
        profile_picture: user.profile_picture || "",
        gender: user.gender || "none",
      });
    }
  }, [user, profileForm]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const changePasswordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      old_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const setPasswordForm = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      new_password: "",
      confirm_password: "",
    },
  });

  const handleAvatarFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, WebP, GIF).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile picture must be 5MB or smaller.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    const formData = new FormData();
    formData.append("profile_picture", file);

    try {
      const res = await uploadProfilePicture(formData).unwrap();
      if (res?.data?.profile_picture) {
        profileForm.setValue("profile_picture", res.data.profile_picture);
      }
      toast.success(res?.message || "Profile picture updated successfully.");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Failed to upload profile picture.")
      );
    } finally {
      setPreviewUrl(null);
      URL.revokeObjectURL(objectUrl);
    }
  };

  const onSaveProfile = async (values: ProfileFormValues) => {
    setProfileError(null);
    try {
      await updateProfile({
        name: values.name.trim(),
        username: values.username.trim().toLowerCase(),
        phone_number: values.phone_number?.trim() || "",
        profile_picture: values.profile_picture?.trim() || "",
        gender:
          values.gender && values.gender !== "none"
            ? (values.gender as "male" | "female")
            : null,
      }).unwrap();
      toast.success("Profile updated successfully.");
    } catch (error) {
      const msg = getApiErrorMessage(error, "Failed to update profile.");
      setProfileError(msg);
      toast.error(msg);
    }
  };

  const onChangePassword = async (values: ChangePasswordFormValues) => {
    setPasswordError(null);
    try {
      const res = await changePassword({
        old_password: values.old_password,
        new_password: values.new_password,
      }).unwrap();
      toast.success(
        res?.message || "Password changed. Please sign in with your new password."
      );
      changePasswordForm.reset();
      router.push("/auth/login");
    } catch (error) {
      const msg = getApiErrorMessage(error, "Failed to change password.");
      setPasswordError(msg);
      toast.error(msg);
    }
  };

  const onSetPassword = async (values: SetPasswordFormValues) => {
    setPasswordError(null);
    try {
      const res = await setPassword({
        new_password: values.new_password,
      }).unwrap();
      toast.success(
        res?.message ||
          "Password set! You can now sign in with email/username or social login."
      );
      setPasswordForm.reset();
    } catch (error) {
      const msg = getApiErrorMessage(error, "Failed to set password.");
      setPasswordError(msg);
      toast.error(msg);
    }
  };

  const avatarSrc = previewUrl || user?.profile_picture || "";

  return (
    <StaggerContainer immediate className="space-y-6">
      <StaggerItem>
      {/* Identity Overview + Profile Picture Uploader */}
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xl font-bold text-primary ring-2 ring-primary/25">
                {avatarSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarSrc}
                    alt={user?.name || "Profile picture"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (user?.name?.charAt(0) || "U").toUpperCase()
                )}
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                title="Change profile picture"
                aria-label="Change profile picture"
                className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:bg-muted disabled:opacity-50"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </motion.button>
            </div>

            <div className="min-w-0">
              <CardTitle className="text-xl truncate">{user?.name}</CardTitle>
              <CardDescription className="mt-1 flex flex-wrap items-center gap-2">
                <span className="truncate">{user?.email}</span>
                <span>•</span>
                <span className="font-mono text-xs text-foreground">
                  @{user?.username}
                </span>
              </CardDescription>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={handleAvatarFileSelected}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadingAvatar ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {t.auth.uploadingPhoto}
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      {t.auth.uploadNewPhoto}
                    </>
                  )}
                </Button>
                <span className="text-[11px] text-muted-foreground">
                  {t.auth.photoHint}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              <CheckCircle2 className="mr-1 h-3 w-3 text-emerald-500" />
              {user?.status || "active"}
            </Badge>
            <Badge variant="outline" className="capitalize">
              <ShieldCheck className="mr-1 h-3 w-3 text-primary" />
              {user?.auth_provider || "email"}
            </Badge>
          </div>
        </CardHeader>
      </Card>
      </StaggerItem>

      <StaggerItem>
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Form */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserIcon className="h-4 w-4 text-primary" />
              {t.auth.profileInfoTitle}
            </CardTitle>
            <CardDescription>{t.auth.profileInfoDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            {profileError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{profileError}</AlertDescription>
              </Alert>
            )}

            <Form {...profileForm}>
              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-4"
              >
                <FormField
                  control={profileForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.auth.fullNameLabel}</FormLabel>
                      <FormControl>
                        <Input disabled={updatingProfile} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={profileForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.auth.usernameLabel}</FormLabel>
                      <FormControl>
                        <Input disabled={updatingProfile} {...field} />
                      </FormControl>
                      <FormDescription>
                        {t.auth.usernameLoginHint}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={profileForm.control}
                    name="phone_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.phoneNumberLabel}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t.auth.phonePlaceholder}
                            disabled={updatingProfile}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={profileForm.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.genderLabel}</FormLabel>
                        <Select
                          value={field.value || "none"}
                          onValueChange={field.onChange}
                          disabled={updatingProfile}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder={t.auth.genderLabel} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">
                              {t.auth.genderPreferNot}
                            </SelectItem>
                            <SelectItem value="male">
                              {t.auth.genderMale}
                            </SelectItem>
                            <SelectItem value="female">
                              {t.auth.genderFemale}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={profileForm.control}
                  name="profile_picture"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.auth.avatarUrlLabel}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com/avatar.png"
                          disabled={updatingProfile}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>{t.auth.avatarUrlHint}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={updatingProfile}>
                  {updatingProfile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.common.saving}
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      {t.auth.saveProfileBtn}
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Set Password (for social auth users without password) OR Change Password */}
        {isSocialWithoutPassword ? (
          <Card className="border-border bg-card">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <KeyRound className="h-4 w-4 text-primary" />
                  {t.auth.setPasswordTitle}
                </CardTitle>
                <Badge variant="secondary" className="capitalize">
                  {formatMessage(t.auth.setPasswordSignInBadge, {
                    provider: user?.auth_provider || "Social",
                  })}
                </Badge>
              </div>
              <CardDescription>
                {formatMessage(t.auth.setPasswordDesc, {
                  provider: user?.auth_provider || "Social",
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {passwordError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{passwordError}</AlertDescription>
                </Alert>
              )}

              <Form {...setPasswordForm}>
                <form
                  onSubmit={setPasswordForm.handleSubmit(onSetPassword)}
                  className="space-y-4"
                >
                  <FormField
                    control={setPasswordForm.control}
                    name="new_password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.newPasswordLabel}</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder={t.auth.minPasswordPlaceholder}
                            autoComplete="new-password"
                            disabled={settingPassword}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={setPasswordForm.control}
                    name="confirm_password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.confirmPasswordLabel}</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder={t.auth.reenterPasswordPlaceholder}
                            autoComplete="new-password"
                            disabled={settingPassword}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={settingPassword}>
                    {settingPassword ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t.auth.settingPassword}
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-4 w-4" />
                        {t.auth.setPasswordBtn}
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-4 w-4 text-primary" />
                {t.auth.changePasswordTitle}
              </CardTitle>
              <CardDescription>{t.auth.changePasswordDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              {passwordError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{passwordError}</AlertDescription>
                </Alert>
              )}

              <Form {...changePasswordForm}>
                <form
                  onSubmit={changePasswordForm.handleSubmit(onChangePassword)}
                  className="space-y-4"
                >
                  <FormField
                    control={changePasswordForm.control}
                    name="old_password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.currentPasswordLabel}</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            autoComplete="current-password"
                            disabled={changingPassword}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={changePasswordForm.control}
                    name="new_password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.newPasswordLabel}</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            autoComplete="new-password"
                            disabled={changingPassword}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={changePasswordForm.control}
                    name="confirm_password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.auth.confirmNewPasswordLabel}</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            autoComplete="new-password"
                            disabled={changingPassword}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={changingPassword}
                  >
                    {changingPassword ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t.auth.updatingPassword}
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-4 w-4" />
                        {t.auth.updatePasswordBtn}
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}
      </div>
      </StaggerItem>
    </StaggerContainer>
  );
}
