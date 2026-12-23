"use client";

import React, { Suspense } from "react";
import LoginForm from "./login-form";
import AuthHeader from "./LoginHeader";
import { useLocale } from "@/i18n/LocaleProvider";
import { Skeleton } from "@/components/ui/skeleton";

const Login = () => {
  const { t } = useLocale();

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-grid-slate opacity-40 dark:bg-grid-light dark:opacity-20" />
      <div className="relative w-full max-w-md space-y-6">
        <AuthHeader
          title={t.auth.loginTitle}
          subtitle={t.auth.loginSubtitle}
        />
        <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
};

export default Login;
