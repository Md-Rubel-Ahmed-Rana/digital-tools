import type { Metadata } from "next";
import HomeApp from "@/apps/home";

export const metadata: Metadata = {
  title: "Digital Tools — Everyday Utilities • All-In-One Media & PDF Suite",
  description:
    "Convert images to branded PDFs, transform PNG to JPG/JPEG, edit PDFs, enhance images, process video and audio, and scan images with OCR—100% locally in Digital Tools.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Digital Tools — Everyday Utilities • All-In-One",
    description:
      "One fast, privacy-first browser workspace for Image to PDF, PNG to JPG, PDF & Image editing, Video & Audio processing, and OCR scanning.",
    url: "/",
    type: "website",
  },
};

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Digital Tools",
  alternateName: "Digital Tools — Everyday Utilities • All-In-One",
  url: "https://tools.mdrubelahmedrana.com",
  description:
    "All-in-one client-side utility platform for Image to PDF, PNG to JPG, PDF editing, image editing, video/audio processing, and OCR scanning.",
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <HomeApp />
    </>
  );
}
