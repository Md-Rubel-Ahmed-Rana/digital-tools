"use client";

import React from "react";
import { Navbar } from "@/apps/shared/Navbar";
import { Footer } from "@/apps/shared/Footer";
import { AuthGuard } from "@/apps/auth/AuthGuard";
import { useLocale } from "@/i18n/LocaleProvider";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { ProfileSettings } from "./ProfileSettings";

const ProfileApp = () => {
  const { t } = useLocale();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <PageTransition>
          <div className="mb-8 space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {t.auth.profilePageTitle}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t.auth.profilePageSubtitle}
            </p>
          </div>
          <AuthGuard>
            <ProfileSettings />
          </AuthGuard>
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
};

export default ProfileApp;
