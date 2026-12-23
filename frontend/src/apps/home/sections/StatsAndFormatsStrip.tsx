"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const METRICS = [
  { value: "10+", label: "Everyday Utilities", sub: "Hisably, Image, PDF, Video & OCR" },
  { value: "100%", label: "Browser-Native", sub: "PDF & media never leave your device" },
  { value: "1:1", label: "Image to PDF Page", sub: "Dedicated page & editable title" },
  { value: "0s", label: "Upload Latency", sub: "Instant browser PDF processing" },
];

const SUPPORTED_FORMATS = [
  "BDT ৳",
  "PNG",
  "JPG / JPEG",
  "PDF",
  "WEBP",
  "GIF",
  "SVG",
  "MP4",
  "WEBM",
  "MP3",
  "WAV",
  "OCR TEXT",
];

export function StatsAndFormatsStrip() {
  return (
    <section className="border-b border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-[#081326]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <StaggerContainer className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {METRICS.map((item) => (
            <StaggerItem key={item.label}>
              <HoverLift y={-3} scale={1.015}>
                <div className="h-full rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 text-center sm:text-left transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-cyan-700">
                  <div className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent dark:from-sky-400 dark:to-cyan-300">
                    {item.value}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {item.label}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.sub}
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <FadeInView delay={0.12} className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <span className="mr-2 text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            Target Ecosystem Formats:
          </span>
          {SUPPORTED_FORMATS.map((fmt) => (
            <Badge
              key={fmt}
              variant="secondary"
              className="border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 transition-transform hover:scale-105 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {fmt}
            </Badge>
          ))}
        </FadeInView>
      </div>
    </section>
  );
}
