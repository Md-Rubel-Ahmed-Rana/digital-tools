"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, FileText, HelpCircle, Sparkles } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/apps/shared/brand";
import { useLocale } from "@/i18n/LocaleProvider";
import { FadeInView } from "@/components/motion/MotionPrimitives";

const FAQS = [
  {
    q: "Are my images uploaded to any server when using Image to PDF?",
    a: "Never. All image decoding, rotation, page framing, watermarking, and PDF generation run 100% locally inside your web browser using HTML5 Canvas and pdf-lib. Your files stay on your device.",
  },
  {
    q: "How does page titling work in the Image to PDF tool?",
    a: "Every image you add becomes its own dedicated PDF page. By default, each page's title is automatically set to the image filename, and you can edit any title inline before exporting.",
  },
  {
    q: "What branding and watermark elements appear on each PDF page?",
    a: `Each page includes the ${BRAND.name} logo, website name, slogan (${BRAND.slogan}), and URL around the page frame, along with a customizable ${BRAND.name} ownership watermark (Diagonal Tiled, Center Emblem, or Dual Stamp).`,
  },
  {
    q: "Which image formats are supported right now?",
    a: "You can upload PNG, JPG/JPEG, WebP, GIF, BMP, and SVG images—even mix different formats in the same PDF document.",
  },
  {
    q: "When are PNG to JPG, PDF Editor, Video Editor, Audio Lab, and OCR Scanner launching?",
    a: "The Image to PDF Studio is live today. The remaining Digital Tools modules—including PNG to JPG/JPEG converter, PDF Editor, Image Editor, Video & Audio processing, and OCR Image Scanner—are actively staged on our modular roadmap.",
  },
];

export function FaqAndCta() {
  const { t } = useLocale();
  return (
    <>
      {/* Section 8: FAQ */}
      <section id="faq" className="border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#081326]">
        <FadeInView className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <Badge className="bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700">
              <HelpCircle className="mr-1 h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" />
              {t.home.faqBadge}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {t.home.faqTitle}
            </h2>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-3">
            {FAQS.map((item, idx) => (
              <AccordionItem
                key={item.q}
                value={`faq-${idx}`}
                className="rounded-xl border border-slate-200 bg-slate-50/50 px-5 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-cyan-800"
              >
                <AccordionTrigger className="py-4 text-left text-base font-semibold text-slate-900 hover:no-underline dark:text-white">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeInView>
      </section>

      {/* Section 9: Final Conversion CTA Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#07152b] via-[#0b274d] to-[#0a4d68] py-18 text-white">
        <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-50" />
        <FadeInView className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-4 py-1.5 text-xs font-semibold text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{BRAND.name} • {BRAND.slogan}</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {t.home.ctaTitle}
          </h2>
          <p className="mx-auto max-w-2xl text-base text-slate-200 sm:text-lg">
            {t.home.ctaSub}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-xl bg-white px-7 text-base font-bold text-slate-950 shadow-xl hover:bg-cyan-50"
            >
              <Link href="/image-to-pdf">
                <FileText className="h-5 w-5 text-blue-600" />
                {t.home.ctaOpenStudio}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-white/25 bg-white/10 px-6 text-base font-semibold text-white hover:bg-white/20"
            >
              <Link href="/#tools">{t.home.ctaViewUpcoming}</Link>
            </Button>
          </div>
        </FadeInView>
      </section>
    </>
  );
}
