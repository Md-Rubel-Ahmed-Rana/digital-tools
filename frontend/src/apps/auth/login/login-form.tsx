"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import {
  useGetLoggedInUserQuery,
  useLoginMutation,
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const loginSchema = z.object({
  credential: z
    .string()
    .trim()
    .min(1, "Please enter your email address or username"),
  password: z.string().min(1, "Please enter your password"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/hisably/dashboard";
  const oauthError = searchParams.get("error");
  const { t } = useLocale();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(
    oauthError === "google_auth_failed" ? t.auth.googleAuthFailed : null
  );

  const { data: currentUserData } = useGetLoggedInUserQuery();
  const [login, { isLoading }] = useLoginMutation();

  useEffect(() => {
    if (currentUserData?.data?._id) {
      router.replace(redirectPath);
    }
  }, [currentUserData, redirectPath, router]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      credential: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await login({
        credential: values.credential.trim(),
        password: values.password,
      }).unwrap();

      toast.success(response?.message || "Signed in successfully!");
      router.push(redirectPath);
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        "Invalid email/username or password."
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
          label={t.auth.continueWithGoogle}
          disabled={isLoading}
        />

        <div className="relative flex items-center py-0.5">
          <div className="grow border-t border-border" />
          <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t.auth.orSignInCredentials}
          </span>
          <div className="grow border-t border-border" />
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="credential"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.credentialLabel}</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      autoComplete="username"
                      placeholder={t.auth.credentialPlaceholder}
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
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.passwordLabel}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder={t.auth.passwordPlaceholder}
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

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.auth.signingIn}
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  {t.auth.signInBtn}
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        <p>
          {t.auth.noAccountPrompt}{" "}
          <Link
            href={
              redirectPath && redirectPath !== "/hisably/dashboard"
                ? `/auth/register?redirect=${encodeURIComponent(redirectPath)}`
                : "/auth/register"
            }
            className="font-semibold text-primary hover:underline"
          >
            {t.auth.createFreeAccount}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
};

export default LoginForm;
