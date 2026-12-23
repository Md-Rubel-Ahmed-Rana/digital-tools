"use client";

import React from "react";
import { Download, SlidersHorizontal, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const STEPS = [
  {
    step: "01",
    icon: UploadCloud,
    title: "Drop or Pick Your Files",
    desc: "Drag and drop PNG, JPG, WebP, GIF, or SVG images directly into your browser—no account or cloud upload needed.",
    accent: "from-blue-600 to-sky-500",
  },
  {
    step: "02",
    icon: SlidersHorizontal,
    title: "Rename Titles, Rotate & Style",
    desc: "Customize each page title (pre-filled with your filename), reorder pages, rotate orientation, and select your watermark style.",
    accent: "from-sky-500 to-cyan-500",
  },
  {
    step: "03",
    icon: Download,
    title: "Preview & Export Branded PDF",
    desc: "Inspect the live page-by-page preview with Digital Tools branding and ownership watermark, then download your PDF instantly.",
    accent: "from-cyan-500 to-teal-500",
  },
];

export function HowItWorks() {
  const { t } = useLocale();
  return (
    <section id="how-it-works" className="bg-slate-50 py-20 dark:bg-[#060f1e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <FadeInView className="mx-auto max-w-2xl text-center space-y-3">
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100 dark:bg-blue-950/80 dark:text-cyan-300 dark:border-blue-800">
            {t.home.howBadge}
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.home.howTitle}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {t.home.howSub}
          </p>
        </FadeInView>

        <StaggerContainer className="grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.step}>
                <HoverLift>
                  <Card
                    className="group relative h-full overflow-hidden border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/75"
                  >
                    <CardContent className="p-7 space-y-4">
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-sm transition-transform duration-300 group-hover:scale-110`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className="font-mono text-3xl font-black text-slate-200 dark:text-slate-800">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{item.title}</h3>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.desc}</p>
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
