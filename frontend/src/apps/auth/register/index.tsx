"use client";

import React, { Suspense } from "react";
import { motion } from "framer-motion";
import AuthHeader from "../login/LoginHeader";
import RegisterForm from "./RegisterForm";
import { useLocale } from "@/i18n/LocaleProvider";
import { MOTION_EASE } from "@/components/motion/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";

const Register = () => {
  const { t } = useLocale();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-grid-slate opacity-40 dark:bg-grid-light dark:opacity-20" />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.3, 0.18] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none fixed -bottom-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: MOTION_EASE }}
        className="relative w-full max-w-lg space-y-6"
      >
        <AuthHeader
          title={t.auth.registerTitle}
          subtitle={t.auth.registerSubtitle}
        />
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <RegisterForm />
        </Suspense>
      </motion.div>
    </div>
  );
};

export default Register;
