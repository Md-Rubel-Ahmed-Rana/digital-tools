"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  FileText,
  Globe,
  PenLine,
  ShieldCheck,
  Stamp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BRAND } from "@/apps/shared/brand";
import { useLocale } from "@/i18n/LocaleProvider";
import { FadeInView, HoverLift } from "@/components/motion/MotionPrimitives";

const SPOTLIGHT_FEATURES = [
  {
    icon: FileText,
    title: "1 Image = 1 Dedicated PDF Page",
    desc: "Every uploaded image automatically occupies its own full PDF page with smart scaling and zero clipping.",
  },
  {
    icon: PenLine,
    title: "Default Filename + Custom Page Title",
    desc: "Each page starts titled with the image filename—edit any title inline before generating your document.",
  },
  {
    icon: Globe,
    title: "Full Brand Frame Around Every Page",
    desc: "Header and footer frame each page with Digital Tools name, slogan, circular & rectangular logo, and URL.",
  },
  {
    icon: Stamp,
    title: "Digital Tools Ownership Watermark",
    desc: "Built-in customizable diagonal, center-emblem, or dual-stamp watermarks protect ownership on every page.",
  },
];

export function FeaturedSpotlight() {
  const { t } = useLocale();
  return (
    <section className="border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#081326]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Visual Blueprint Preview */}
          <FadeInView x={-24} y={0} className="order-2 lg:order-1 lg:col-span-6">
            <HoverLift y={-4} scale={1.01}>
            <div className="relative rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-100 via-blue-50/50 to-cyan-50/60 p-6 sm:p-8 shadow-inner dark:border-slate-800 dark:from-slate-900 dark:via-[#0b1f3a] dark:to-[#09293e]">
              <Badge className="mb-4 bg-white text-blue-700 border border-blue-200 shadow-xs dark:bg-slate-900 dark:text-cyan-300 dark:border-slate-700">
                <Award className="mr-1 h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                Live PDF Page Blueprint
              </Badge>

              {/* Simulated Branded PDF Sheet */}
              <Card className="overflow-hidden border-slate-300/90 bg-white shadow-xl">
                {/* Branded Page Header */}
                <div className="flex items-center justify-between border-b-2 border-cyan-500 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-8 w-8 overflow-hidden rounded-full border border-blue-200">
                      <Image
                        src={BRAND.logoCircular}
                        alt="Digital Tools Logo"
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{BRAND.name}</p>
                      <p className="text-[10px] font-medium text-cyan-700">{BRAND.slogan}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-bold text-slate-800">Page 1 of 3</p>
                    <p className="text-[10px] text-slate-500">{BRAND.url}</p>
                  </div>
                </div>

                {/* Page Title Strip */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-blue-50/60 px-4 py-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-800">
                      PAGE 1 TITLE
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      product-showcase-shot.png
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 italic">Editable</span>
                </div>

                {/* Image Area + Ownership Watermark */}
                <CardContent className="p-4">
                  <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50">
                    {/* Simulated Photo */}
                    <div className="text-center space-y-1.5">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">
                        <FileText className="h-7 w-7" />
                      </div>
                      <p className="text-xs font-semibold text-slate-700">
                        Your High-Resolution Image
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Auto-scaled &amp; rotated inside safe margins
                      </p>
                    </div>

                    {/* Watermark Overlay */}
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rotate-[-24deg] select-none opacity-20">
                      <span className="text-2xl font-black tracking-[0.25em] text-blue-700">
                        DIGITAL TOOLS
                      </span>
                      <span className="text-[10px] font-bold tracking-widest text-cyan-700">
                        {BRAND.displayUrl} • OWNERSHIP PROTECTED
                      </span>
                    </div>
                  </div>
                </CardContent>

                {/* Branded Page Footer */}
                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-[10px] text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {BRAND.name} • {BRAND.displayUrl}
                  </span>
                  <span className="font-semibold text-blue-700">
                    © {BRAND.name} | Page 1 of 3
                  </span>
                </div>
              </Card>
            </div>
            </HoverLift>
          </FadeInView>

          {/* Copy */}
          <FadeInView x={24} y={0} delay={0.08} className="order-1 lg:order-2 lg:col-span-6 space-y-6">
            <Badge className="bg-cyan-50 text-cyan-800 border border-cyan-200 hover:bg-cyan-50 dark:bg-cyan-950/70 dark:text-cyan-300 dark:border-cyan-800">
              {t.home.spotlightBadge}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {t.home.spotlightTitle}
            </h2>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t.home.spotlightSub}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              {SPOTLIGHT_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5 dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <Icon className="h-4 w-4 text-blue-600 shrink-0 dark:text-cyan-400" />
                      <span>{feat.title}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{feat.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold shadow-md shadow-blue-500/20 hover:opacity-95"
              >
                <Link href="/image-to-pdf">
                  {t.home.spotlightBtn}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {t.home.spotlightLocalNote}
              </span>
            </div>
          </FadeInView>
        </div>
      </div>
    </section>
  );
}
