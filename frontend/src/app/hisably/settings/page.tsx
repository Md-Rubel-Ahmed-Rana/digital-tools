import type { Metadata } from "next";
import HisablySettingsView from "@/apps/hisably/settings";

export const metadata: Metadata = {
  title: "Profile & Settings — Hisably",
  description:
    "Update your Digital Tools profile, login username, avatar URL, and password from Hisably.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/hisably/settings",
  },
};

export default function HisablySettingsPage() {
  return <HisablySettingsView />;
}
