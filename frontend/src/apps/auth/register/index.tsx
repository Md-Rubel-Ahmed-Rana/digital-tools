"use client";

import React, { Suspense } from "react";
import AuthHeader from "../login/LoginHeader";
import RegisterForm from "./RegisterForm";
import { useLocale } from "@/i18n/LocaleProvider";
import { Skeleton } from "@/components/ui/skeleton";

const Register = () => {
  const { t } = useLocale();

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-grid-slate opacity-40 dark:bg-grid-light dark:opacity-20" />
      <div className="relative w-full max-w-lg space-y-6">
        <AuthHeader
          title={t.auth.registerTitle}
          subtitle={t.auth.registerSubtitle}
        />
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
};

export default Register;
