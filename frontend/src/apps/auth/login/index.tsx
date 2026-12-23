"use client";

import React, { Suspense } from "react";
import { motion } from "framer-motion";
import LoginForm from "./login-form";
import AuthHeader from "./LoginHeader";
import { useLocale } from "@/i18n/LocaleProvider";
import { MOTION_EASE } from "@/components/motion/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";

const Login = () => {
  const { t } = useLocale();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-grid-slate opacity-40 dark:bg-grid-light dark:opacity-20" />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.3, 0.18] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none fixed -top-32 -right-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: MOTION_EASE }}
        className="relative w-full max-w-md space-y-6"
      >
        <AuthHeader
          title={t.auth.loginTitle}
          subtitle={t.auth.loginSubtitle}
        />
        <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
          <LoginForm />
        </Suspense>
      </motion.div>
    </div>
  );
};

export default Login;
