import type { Metadata } from "next";
import ImageToPdf from "@/apps/image-to-pdf";

export const metadata: Metadata = {
  title: "Image to PDF Converter — Branded, Titled & Watermarked Pages",
  description:
    "Convert PNG, JPG, JPEG, WebP, GIF, and SVG images into a multi-page PDF with Digital Tools. Every image becomes its own titled page with brand header, footer, URL, and ownership watermark.",
  keywords: [
    "Image to PDF",
    "JPG to PDF",
    "PNG to PDF",
    "watermarked PDF converter",
    "titled PDF pages",
    "Digital Tools Image to PDF",
  ],
  alternates: {
    canonical: "/image-to-pdf",
  },
  openGraph: {
    title: "Image to PDF Studio | Digital Tools",
    description:
      "Turn each image into a dedicated PDF page with custom editable titles, Digital Tools brand framing, and ownership watermarks directly in your browser.",
    url: "/image-to-pdf",
    type: "website",
  },
};

const IMAGE_TO_PDF_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Digital Tools — Image to PDF Studio",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any Web Browser",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Each uploaded image becomes a dedicated PDF page",
    "Editable per-page title defaulting to image filename",
    "Digital Tools logo, name, slogan, and URL around every page",
    "Ownership watermark embedded on every PDF page",
  ],
};

export default function ImageToPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(IMAGE_TO_PDF_JSON_LD) }}
      />
      <ImageToPdf />
    </>
  );
}
