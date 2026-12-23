"use client";

import React from "react";
import {
  Cpu,
  Eye,
  FileCheck2,
  Layers3,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const ADVANTAGES = [
  {
    icon: ShieldAlert,
    title: "Zero Server Uploads",
    desc: "Your sensitive receipts, IDs, client mockups, and media never touch a remote server—everything executes inside your browser memory.",
    highlight: true,
  },
  {
    icon: Cpu,
    title: "Crisp Vector & Image Rendering",
    desc: "Hardware-accelerated image normalization with crisp vector typography, exact page sizing (A4, Letter, Legal, Fit), and loss-aware compression.",
  },
  {
    icon: Eye,
    title: "True WYSIWYG Page Preview",
    desc: "See every page title, rotation, margin, header logo, URL, and Digital Tools watermark before you even hit download.",
  },
  {
    icon: FileCheck2,
    title: "Ownership-First Watermarking",
    desc: "Built-in Digital Tools watermark presets ensure clear brand provenance on exported PDFs so shared documents remain traceable.",
  },
  {
    icon: Layers3,
    title: "Unified Design Across Tools",
    desc: "Learn one clean interface and feel right at home across Image to PDF, PNG to JPG, Video Trimmer, Audio Lab, and OCR Scanner.",
  },
  {
    icon: Smartphone,
    title: "Desktop & Mobile Ready",
    desc: "Responsive shadcn/ui workspace adapts cleanly whether you are batch-converting 30 screenshots on desktop or snapping receipts on mobile.",
  },
];

export function WhyDigitalTools() {
  const { t } = useLocale();
  return (
    <section id="why-digital-tools" className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#081326]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <FadeInView className="max-w-2xl space-y-3">
          <Badge className="bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-50 dark:bg-cyan-950/70 dark:text-cyan-300 dark:border-cyan-800">
            {t.home.whyBadge}
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.home.whyTitle}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {t.home.whySub}
          </p>
        </FadeInView>

        <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ADVANTAGES.map((adv) => {
            const Icon = adv.icon;
            return (
              <StaggerItem key={adv.title}>
                <HoverLift>
                  <Card
                    className={`group h-full transition-shadow hover:shadow-lg ${
                      adv.highlight
                        ? "border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-cyan-50/70 shadow-sm dark:border-cyan-800/60 dark:from-blue-950/50 dark:via-slate-900 dark:to-cyan-950/40"
                        : "border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/60"
                    }`}
                  >
                    <CardContent className="p-6 space-y-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 text-blue-600 shadow-xs transition-transform duration-300 group-hover:scale-110 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{adv.title}</h3>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{adv.desc}</p>
                    </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
