"use client";

import React from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { HisablyShell } from "../components/HisablyShell";
import { ProfileSettings } from "@/apps/auth/profile/ProfileSettings";

export default function HisablySettingsView() {
  const { t } = useLocale();

  return (
    <HisablyShell
      title={t.hisably.settings.title}
      subtitle={t.hisably.settings.subtitle}
    >
      <ProfileSettings />
    </HisablyShell>
  );
}
