"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  useGetLoggedInUserQuery,
  useRegisterMutation,
} from "@/features/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { useLocale } from "@/i18n/LocaleProvider";
import { GoogleAuthButton } from "@/apps/auth/components/GoogleAuthButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be at most 100 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    username: z
      .string()
      .trim()
      .refine(
        (val) =>
          val === "" ||
          (val.length >= 3 && val.length <= 30 && /^[a-zA-Z0-9_.-]+$/.test(val)),
        "Username must be 3-30 chars (letters, numbers, _, ., -)"
      )
      .optional(),
    phone_number: z.string().trim().max(30).optional(),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(64, "Password must be at most 64 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const RegisterForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/hisably/dashboard";
  const { t } = useLocale();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { data: currentUserData } = useGetLoggedInUserQuery();
  const [registerUser, { isLoading }] = useRegisterMutation();

  useEffect(() => {
    if (currentUserData?.data?._id) {
      router.replace(redirectPath);
    }
  }, [currentUserData, redirectPath, router]);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      username: "",
      phone_number: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        ...(values.username?.trim()
          ? { username: values.username.trim().toLowerCase() }
          : {}),
        ...(values.phone_number?.trim()
          ? { phone_number: values.phone_number.trim() }
          : {}),
        password: values.password,
      };

      const res = await registerUser(payload).unwrap();
      toast.success(
        res?.message || "Account created! Welcome to Digital Tools."
      );
      router.push(redirectPath);
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        "Could not create account. Please review your details."
      );
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <Card className="border-border bg-card shadow-xl shadow-slate-950/5 dark:shadow-black/30">
      <CardContent className="pt-6 space-y-5">
        <AnimatePresence initial={false}>
          {serverError && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <GoogleAuthButton
          redirectPath={redirectPath}
          label={t.auth.signUpWithGoogle}
          disabled={isLoading}
        />

        <div className="relative flex items-center py-0.5">
          <div className="grow border-t border-border" />
          <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t.auth.orRegisterEmail}
          </span>
          <div className="grow border-t border-border" />
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.fullNameLabel}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t.auth.fullNamePlaceholder}
                      autoComplete="name"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.emailLabel}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={t.auth.emailPlaceholder}
                      autoComplete="email"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.auth.usernameOptionalLabel}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t.auth.usernamePlaceholder}
                        autoComplete="username"
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {t.auth.usernameAutoHint}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.auth.phoneOptionalLabel}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t.auth.phonePlaceholder}
                        autoComplete="tel"
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.auth.passwordLabel}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={t.auth.minPasswordPlaceholder}
                          autoComplete="new-password"
                          disabled={isLoading}
                          className="pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.auth.confirmPasswordLabel}</FormLabel>
                    <FormControl>
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder={t.auth.reenterPasswordPlaceholder}
                        autoComplete="new-password"
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.auth.creatingAccount}
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  {t.auth.createAccountBtn}
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        <p>
          {t.auth.alreadyAccountPrompt}{" "}
          <Link
            href={
              redirectPath && redirectPath !== "/hisably/dashboard"
                ? `/auth/login?redirect=${encodeURIComponent(redirectPath)}`
                : "/auth/login"
            }
            className="font-semibold text-primary hover:underline"
          >
            {t.auth.signInInstead}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
};

export default RegisterForm;
