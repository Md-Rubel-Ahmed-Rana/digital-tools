import type { Metadata } from "next";
import Register from "@/apps/auth/register";

export const metadata: Metadata = {
  title: "Create Account — Digital Tools & Hisably",
  description:
    "Create your free global Digital Tools account to start tracking borrowed and lent money in Hisably with private, cookie-secured storage.",
  keywords: [
    "Digital Tools Register",
    "Hisably Sign Up",
    "Create Account",
    "Personal Finance Tracker Signup",
  ],
  alternates: {
    canonical: "/auth/register",
  },
  openGraph: {
    title: "Create Account | Digital Tools",
    description:
      "Sign up for a free Digital Tools account to unlock Hisably Personal Debt & Loan Tracker.",
    url: "/auth/register",
    type: "website",
  },
};

const REGISTER_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Register — Digital Tools",
  description: "Account registration page for Digital Tools and Hisably.",
};

const RegisterPage = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(REGISTER_JSON_LD) }}
      />
      <Register />
    </>
  );
};

export default RegisterPage;
