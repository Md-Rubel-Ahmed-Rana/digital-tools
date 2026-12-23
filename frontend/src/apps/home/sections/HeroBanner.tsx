"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Lock,
  ScanText,
  Sparkles,
  Video,
  Wallet,
  Wand2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BRAND } from "@/apps/shared/brand";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FloatAmbient,
  MOTION_EASE,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export function HeroBanner() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 bg-[#061224] text-white">
      {/* Ambient Animated Background Glows + Grid */}
      <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60" />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.36, 0.22] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.05, 0.95, 1.05], opacity: [0.18, 0.32, 0.18] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-cyan-500/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <StaggerContainer
            immediate
            staggerDelay={0.08}
            className="lg:col-span-7 space-y-7"
          >
            <StaggerItem>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                <span>{t.home.heroBadge}</span>
                <Badge className="bg-cyan-400/20 text-cyan-200 border-0 text-[10px] px-1.5 py-0">
                  v1.0
                </Badge>
              </div>
            </StaggerItem>

            <StaggerItem>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                {t.home.heroTitlePrefix}{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-400 bg-clip-text text-transparent">
                  {t.home.heroTitleHighlight}
                </span>{" "}
                {t.home.heroTitleSuffix}
              </h1>
            </StaggerItem>

            <StaggerItem>
              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {t.home.heroSubtitle}
              </p>
            </StaggerItem>

            {/* Primary CTAs */}
            <StaggerItem>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-xl bg-emerald-600 px-6 text-base font-semibold text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-500"
                  >
                    <Link href="/hisably">
                      <Wallet className="h-5 w-5" />
                      {t.home.openHisably}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-6 text-base font-semibold text-white shadow-lg shadow-cyan-500/25 hover:opacity-95"
                  >
                    <Link href="/image-to-pdf">
                      <FileText className="h-5 w-5" />
                      {t.home.launchImageToPdf}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-12 rounded-xl border-slate-700 bg-slate-900/60 px-6 text-base font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
                  >
                    <Link href="/#tools">{t.home.browseAllTools}</Link>
                  </Button>
                </motion.div>
              </div>
            </StaggerItem>

            {/* Trust Highlights */}
            <StaggerItem>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-xs font-medium text-slate-300 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-cyan-400" />
                  {t.home.trustPrivacy}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-sky-400" />
                  {t.home.trustSpeed}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {t.home.trustAuth}
                </span>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Right Visual Studio Showcase Card */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: MOTION_EASE }}
            className="lg:col-span-5"
          >
            <FloatAmbient distance={7} duration={6}>
              <Card className="relative overflow-hidden border-slate-700/70 bg-slate-900/75 text-white shadow-2xl shadow-blue-950/60 backdrop-blur-xl">
                <CardContent className="p-5 sm:p-6 space-y-5">
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-cyan-400/50">
                        <Image
                          src={BRAND.logoCircular}
                          alt="Digital Tools Emblem"
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          {BRAND.name} Workspace
                        </p>
                        <p className="text-[11px] text-cyan-300/90">
                          {BRAND.displayUrl}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                      {t.home.workspaceReady}
                    </Badge>
                  </div>

                  {/* Live Flagship Preview: Hisably */}
                  <motion.div
                    whileHover={{ scale: 1.015 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/70 to-slate-900 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                          <Wallet className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {t.home.hisablyCardTitle}
                          </p>
                          <p className="text-[11px] text-emerald-200/80">
                            {t.home.hisablyCardSub}
                          </p>
                        </div>
                      </div>
                      <Badge className="border-0 bg-emerald-500 font-semibold text-slate-950">
                        {t.home.liveBadge}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        asChild
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-500 font-semibold"
                      >
                        <Link href="/hisably">
                          {t.home.exploreHisably}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="border-emerald-500/40 bg-slate-900/70 text-emerald-200 hover:bg-emerald-950 hover:text-white"
                      >
                        <Link href="/hisably/dashboard">
                          {t.home.openDashboard}
                        </Link>
                      </Button>
                    </div>
                  </motion.div>

                  {/* Live Flagship Preview */}
                  <motion.div
                    whileHover={{ scale: 1.015 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="rounded-xl border border-cyan-500/30 bg-gradient-to-br from-slate-800/90 to-slate-900 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {t.home.imagePdfTitle}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {t.home.imagePdfSub}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-cyan-500 text-slate-950 font-semibold border-0">
                        {t.home.liveBadge}
                      </Badge>
                    </div>

                    {/* Mini PDF page mockup */}
                    <div className="relative rounded-lg border border-slate-700 bg-white p-3 text-slate-900 shadow-inner">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 text-[10px]">
                        <span className="font-bold text-slate-800">
                          Digital Tools
                        </span>
                        <span className="text-cyan-700 font-medium">
                          {BRAND.displayUrl}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between rounded bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700">
                        <span>Title: invoice-scan-01.png</span>
                        <span className="text-blue-600">Page 1</span>
                      </div>
                      <div className="relative mt-2 flex h-20 items-center justify-center overflow-hidden rounded border border-dashed border-slate-300 bg-gradient-to-br from-blue-50 to-cyan-50">
                        <span className="rotate-[-18deg] text-sm font-black tracking-widest text-blue-700/20 select-none">
                          DIGITAL TOOLS
                        </span>
                      </div>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      className="w-full bg-white text-slate-950 hover:bg-cyan-50 font-semibold"
                    >
                      <Link href="/image-to-pdf">
                        {t.home.openImagePdf}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </motion.div>

                  {/* Upcoming Modules Mini List */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 transition-colors hover:border-sky-500/40">
                      <Wand2 className="mx-auto mb-1 h-4 w-4 text-sky-400" />
                      <p className="font-medium text-slate-200">Image Studio</p>
                      <p className="text-[10px] text-slate-500">PNG → JPG</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 transition-colors hover:border-cyan-500/40">
                      <ScanText className="mx-auto mb-1 h-4 w-4 text-cyan-400" />
                      <p className="font-medium text-slate-200">OCR Scanner</p>
                      <p className="text-[10px] text-slate-500">Extract Text</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 transition-colors hover:border-indigo-500/40">
                      <Video className="mx-auto mb-1 h-4 w-4 text-indigo-400" />
                      <p className="font-medium text-slate-200">Media Lab</p>
                      <p className="text-[10px] text-slate-500">
                        Video &amp; Audio
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FloatAmbient>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
