import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Register — Digital Tools",
  description: "Redirecting to Digital Tools Registration.",
};

export default function RegisterRedirectPage() {
  redirect("/auth/register");
}
