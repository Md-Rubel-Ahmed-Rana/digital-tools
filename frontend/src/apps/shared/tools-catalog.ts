export type ToolCategory =
  | "finance"
  | "pdf"
  | "image"
  | "video"
  | "audio"
  | "scanner";

export interface DigitalToolItem {
  id: string;
  name: string;
  shortDesc: string;
  category: ToolCategory;
  categoryLabel: string;
  href: string;
  status: "live" | "soon";
  badge?: string;
  highlights: string[];
  iconName:
    | "Wallet"
    | "FileText"
    | "Image"
    | "FileEdit"
    | "Wand2"
    | "ScanText"
    | "Video"
    | "Film"
    | "AudioWaveform"
    | "Layers"
    | "Scissors"
    | "Sparkles"
    | "FileImage";
}

export const TOOL_CATEGORIES: { id: "all" | ToolCategory; label: string }[] = [
  { id: "all", label: "All Tools" },
  { id: "finance", label: "Finance & Hisably" },
  { id: "pdf", label: "PDF & Docs" },
  { id: "image", label: "Image Studio" },
  { id: "scanner", label: "Scanner & OCR" },
  { id: "video", label: "Video Suite" },
  { id: "audio", label: "Audio Lab" },
];

export const DIGITAL_TOOLS_CATALOG: DigitalToolItem[] = [
  {
    id: "hisably",
    name: "Hisably — Debt & Loan Tracker",
    shortDesc:
      "Track money borrowed from others and money lent to others with partial payments, split allocations, notes, and live balances.",
    category: "finance",
    categoryLabel: "Finance & Hisably",
    href: "/hisably",
    status: "live",
    badge: "Live App",
    highlights: [
      "Separate Borrowed & Lent ledgers",
      "Split & partial payment allocations",
      "Voidable history & direct Taka (৳) tracking",
    ],
    iconName: "Wallet",
  },
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    shortDesc:
      "Convert multiple images into a branded, watermarked PDF where every image becomes a titled page.",
    category: "pdf",
    categoryLabel: "PDF & Docs",
    href: "/image-to-pdf",
    status: "live",
    badge: "Live Studio",
    highlights: [
      "1 image per PDF page",
      "Editable per-page titles",
      "Brand header, footer & watermark",
    ],
    iconName: "FileText",
  },
  {
    id: "png-to-jpg",
    name: "PNG to JPG / JPEG",
    shortDesc:
      "Batch-convert transparent PNGs into crisp, lightweight JPG/JPEG files with custom background fill and quality.",
    category: "image",
    categoryLabel: "Image Studio",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Lossless & compressed presets", "Custom matte color", "Batch ZIP export"],
    iconName: "FileImage",
  },
  {
    id: "pdf-editor",
    name: "PDF Editor",
    shortDesc:
      "Merge, split, reorder, annotate, sign, and stamp watermarks onto existing PDF documents effortlessly.",
    category: "pdf",
    categoryLabel: "PDF & Docs",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Merge & split pages", "Text & signature overlay", "Page rotation & numbering"],
    iconName: "FileEdit",
  },
  {
    id: "image-editor",
    name: "Image Editor",
    shortDesc:
      "Crop, resize, adjust exposure, apply filters, add text, and export studio-ready graphics in your browser.",
    category: "image",
    categoryLabel: "Image Studio",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Smart aspect-ratio crop", "Color & filter presets", "Frame & watermark overlay"],
    iconName: "Wand2",
  },
  {
    id: "image-scanner-ocr",
    name: "Image Scanner & OCR",
    shortDesc:
      "Scan documents or photos to extract editable text (OCR) or isolate clean embedded images automatically.",
    category: "scanner",
    categoryLabel: "Scanner & OCR",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Multi-language OCR", "Perspective deskew", "Extract text & cutouts"],
    iconName: "ScanText",
  },
  {
    id: "video-editor",
    name: "Video Editor",
    shortDesc:
      "Trim clips, stitch scenes, crop aspect ratios for Reels/Shorts, and burn in titles with zero uploads.",
    category: "video",
    categoryLabel: "Video Suite",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Frame-accurate trim", "Aspect ratio presets", "Fast client rendering"],
    iconName: "Video",
  },
  {
    id: "video-converter",
    name: "Video Compressor & Converter",
    shortDesc:
      "Shrink large MP4, MOV, and WebM recordings while preserving sharp visual clarity for easy sharing.",
    category: "video",
    categoryLabel: "Video Suite",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Target file-size mode", "MP4 / WebM / GIF", "Audio track toggle"],
    iconName: "Film",
  },
  {
    id: "audio-processor",
    name: "Audio Processor & Converter",
    shortDesc:
      "Trim, normalize volume, remove background hum, and convert between MP3, WAV, AAC, and OGG.",
    category: "audio",
    categoryLabel: "Audio Lab",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Waveform trimmer", "Loudness normalization", "Instant format conversion"],
    iconName: "AudioWaveform",
  },
  {
    id: "smart-cutout",
    name: "Background & Layer Studio",
    shortDesc:
      "Isolate subjects from product shots or portraits and swap backgrounds cleanly in seconds.",
    category: "image",
    categoryLabel: "Image Studio",
    href: "/#tools",
    status: "soon",
    badge: "Coming Soon",
    highlights: ["Edge-aware cutout", "Transparent PNG export", "Brand backdrop templates"],
    iconName: "Layers",
  },
];
