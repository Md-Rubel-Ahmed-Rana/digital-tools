import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Sign In — Digital Tools",
  description: "Redirecting to Digital Tools Sign In.",
};

export default function LoginRedirectPage() {
  redirect("/auth/login");
}
