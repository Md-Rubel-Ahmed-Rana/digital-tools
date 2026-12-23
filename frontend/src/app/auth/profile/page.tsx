import type { Metadata } from "next";
import ProfileApp from "@/apps/auth/profile";

export const metadata: Metadata = {
  title: "Account & Profile Settings — Digital Tools",
  description:
    "Manage your global Digital Tools account profile, username, avatar URL, and password.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/auth/profile",
  },
};

export default function AuthProfilePage() {
  return <ProfileApp />;
}
