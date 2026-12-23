import type { Metadata } from "next";
import HisablyHome from "@/apps/hisably";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://hisably.mdrubelahmedrana.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    absolute:
      "Hisably — Personal Debt & Loan Tracker | Track Borrowed & Lent Money",
  },

  description:
    "Take control of your personal finances with Hisably. Track borrowed money, lent money, partial repayments, outstanding balances, and every transaction in one simple debt and loan management app.",

  applicationName: "Hisably",

  keywords: [
    "Hisably",
    "personal debt tracker",
    "loan tracker",
    "borrowed money tracker",
    "lent money tracker",
    "debt management app",
    "personal finance tracker",
    "money lending tracker",
    "loan repayment tracker",
    "track money owed",
    "track money borrowed",
    "track money lent",
    "debt management",
    "personal loan management",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    url: "/",
    siteName: "Hisably",
    title: "Hisably — Every Taka. Every Person. Under Control.",
    description:
      "Know what you owe. Know what you're owed. Manage borrowed money, lent money, repayments, and outstanding balances with Hisably.",
    locale: "en_BD",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Hisably — Personal Debt & Loan Tracker",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Hisably — Personal Debt & Loan Tracker",
    description:
      "Track borrowed money, lent money, repayments, and outstanding balances. Keep every taka under control with Hisably.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "finance",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Hisably",
      description:
        "A simple personal debt and loan tracker for managing borrowed money, lent money, repayments, and outstanding balances.",
      inLanguage: "en",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#software`,
      name: "Hisably",
      applicationCategory: "FinanceApplication",
      applicationSubCategory: "Personal Finance",
      operatingSystem: "Web",
      url: siteUrl,
      description:
        "Hisably helps individuals track money borrowed, money lent, partial repayments, and outstanding debt balances in one place.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "BDT",
        description: "Pricing and availability may vary.",
      },
    },
  ],
};

const HisablyHomePage = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <HisablyHome />
    </>
  );
};

export default HisablyHomePage;
