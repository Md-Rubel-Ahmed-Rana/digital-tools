"use client";

import React from "react";
import { Briefcase, Camera, GraduationCap, ReceiptText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FadeInView,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const USE_CASES = [
  {
    icon: GraduationCap,
    role: "Students & Researchers",
    title: "Compile Lecture Notes & Whiteboard Photos",
    desc: "Turn 20 phone snapshots of slides or lab notebooks into one clean, titled PDF study packet—with each slide named by topic.",
    tag: "Study Packets",
  },
  {
    icon: Camera,
    role: "Designers & Photographers",
    title: "Deliver Branded Visual Proof Sheets",
    desc: "Package UI mockups or photo proofs where each page carries its asset title, brand header, and Digital Tools ownership watermark.",
    tag: "Client Proofs",
  },
  {
    icon: ReceiptText,
    role: "Finance & Everyday Admin",
    title: "Archive Receipts, Bills & ID Scans",
    desc: "Group monthly expense receipts into a single A4 PDF with custom dates/merchant names as page titles—privately on your device.",
    tag: "Paperless Docs",
  },
  {
    icon: Briefcase,
    role: "Freelancers & Agencies",
    title: "Streamline Everyday Media Workflows",
    desc: "Soon convert PNG logos to compressed JPEGs, extract text from scanned invoices via OCR, and trim promo clips in one hub.",
    tag: "Agency Kit",
  },
];

export function UseCasesSection() {
  const { t } = useLocale();
  return (
    <section className="bg-slate-50 py-20 dark:bg-[#060f1e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <FadeInView className="mx-auto max-w-2xl text-center space-y-3">
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100 dark:bg-blue-950/80 dark:text-cyan-300 dark:border-blue-800">
            {t.home.useCasesBadge}
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.home.useCasesTitle}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {t.home.useCasesSub}
          </p>
        </FadeInView>

        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <HoverLift>
                  <Card
                    className="group flex h-full flex-col justify-between border-slate-200 bg-white transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/75"
                  >
                    <CardHeader className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-transform duration-300 group-hover:scale-110 dark:bg-blue-950/70 dark:text-cyan-400">
                          <Icon className="h-5 w-5" />
                        </span>
                        <Badge variant="secondary" className="text-[11px] dark:bg-slate-800 dark:text-slate-300">
                          {item.tag}
                        </Badge>
                      </div>
                      <p className="text-xs font-semibold tracking-wide text-cyan-700 uppercase dark:text-cyan-400">
                        {item.role}
                      </p>
                      <CardTitle className="text-lg font-bold text-slate-900 leading-snug dark:text-white">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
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
