import type { Metadata } from "next";
import Login from "@/apps/auth/login";

export const metadata: Metadata = {
  title: "Sign In — Digital Tools & Hisably Account",
  description:
    "Sign in securely to your Digital Tools global account using your email address or username to access Hisably Personal Debt & Loan Tracker and your saved tools.",
  keywords: [
    "Digital Tools Login",
    "Hisably Login",
    "Sign In",
    "Personal Debt Tracker Login",
  ],
  alternates: {
    canonical: "/auth/login",
  },
  openGraph: {
    title: "Sign In | Digital Tools",
    description:
      "Access your Digital Tools and Hisably workspace with secure cookie-based authentication.",
    url: "/auth/login",
    type: "website",
  },
};

const LOGIN_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Sign In — Digital Tools",
  description:
    "Global authentication portal for Digital Tools applications including Hisably.",
};

const LoginPage = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(LOGIN_JSON_LD) }}
      />
      <Login />
    </>
  );
};

export default LoginPage;
