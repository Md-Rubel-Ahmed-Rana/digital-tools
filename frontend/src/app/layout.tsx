import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/apps/shared/ThemeProvider";
import { PwaProvider } from "@/apps/shared/PwaProvider";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { MotionProvider } from "@/providers/MotionProvider";
import { BRAND } from "@/apps/shared/brand";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import ReduxProvider from "@/providers/ReduxProvider";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#060f1e" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: `${BRAND.name} — ${BRAND.slogan}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Digital Tools is an all-in-one browser-native utility suite for Image to PDF, PNG to JPG/JPEG, PDF editing, image editing, video/audio processing, and OCR scanning.",
  applicationName: BRAND.name,
  keywords: [
    "Digital Tools",
    "Image to PDF",
    "PNG to JPG",
    "PDF Editor",
    "Image Editor",
    "Video Editor",
    "Audio Processor",
    "OCR Image Scanner",
    "online utilities",
  ],
  appleWebApp: {
    capable: true,
    title: BRAND.name,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/images/favicon-circular.png",
    apple: "/icons/icon-192x192.png",
  },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.slogan}`,
    description:
      "Fast, private, browser-based tools for images, PDFs, video, audio, and smart text extraction.",
    images: [
      {
        url: "/images/brand-logo-rectangular.png",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — ${BRAND.slogan}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.slogan}`,
    description:
      "Fast, private, browser-based tools for images, PDFs, video, audio, and OCR.",
    images: ["/images/brand-logo-rectangular.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <MotionProvider>
            <LocaleProvider>
              <ReduxProvider>
                <PwaProvider>{children}</PwaProvider>
                <Toaster />
              </ReduxProvider>
            </LocaleProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
