"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  ChartNoAxesCombined,
  ShieldCheck,
  Users,
  Check,
  CircleDollarSign,
  Clock3,
  HandCoins,
  Sparkles,
  LayoutDashboard,
  Home,
} from "lucide-react";
import { useGetLoggedInUserQuery } from "@/features/auth";
import { ThemeToggle } from "@/apps/shared/ThemeToggle";
import { LanguageToggle } from "@/apps/shared/LanguageToggle";
import { BRAND } from "@/apps/shared/brand";
import { useLocale } from "@/i18n/LocaleProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FadeInView,
  FloatAmbient,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const FEATURE_ICONS = [
  HandCoins,
  ArrowDownLeft,
  ChartNoAxesCombined,
  Clock3,
  Users,
  ShieldCheck,
];

const HisablyHome = () => {
  const { t } = useLocale();
  const { data: userData } = useGetLoggedInUserQuery();
  const user = userData?.data;

  const primaryHref = user
    ? "/hisably/dashboard"
    : "/auth/register?redirect=%2Fhisably%2Fdashboard";
  const loginHref = "/auth/login?redirect=%2Fhisably%2Fdashboard";

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link href="/hisably" className="flex items-center">
              <div className="relative h-10 w-32 sm:w-36 overflow-hidden rounded-xl bg-white/95 px-2 py-1 shadow-xs ring-1 ring-emerald-500/15">
                <Image
                  src={BRAND.hisablyLogo}
                  alt="Hisably Logo"
                  fill
                  sizes="144px"
                  className="object-contain p-1"
                  priority
                />
              </div>
            </Link>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex text-muted-foreground"
            >
              <Link href="/">
                <Home className="h-3.5 w-3.5" />
                {BRAND.name}
              </Link>
            </Button>
          </div>

          <div className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
            <a
              href="#features"
              className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {t.hisably.landing.navFeatures}
            </a>
            <a
              href="#how-it-works"
              className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {t.hisably.landing.navHowItWorks}
            </a>
            <a
              href="#about"
              className="transition hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {t.hisably.landing.navWhyHisably}
            </a>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            {user ? (
              <Button
                asChild
                size="sm"
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Link href="/hisably/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {t.hisably.landing.openDashboard}
                  </span>
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link href={loginHref}>{t.hisably.landing.logIn}</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="bg-emerald-600 text-white shadow-lg shadow-emerald-900/15 hover:bg-emerald-700"
                >
                  <Link href={primaryHref}>
                    {t.hisably.landing.getStarted}{" "}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-16 lg:pb-28 lg:pt-24">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.55, 0.85, 0.55] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-40 -top-40 h-125 w-125 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <StaggerContainer immediate staggerDelay={0.07}>
            <StaggerItem>
              <Badge
                variant="outline"
                className="mb-7 gap-2 border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300"
              >
                <Sparkles className="h-4 w-4" />
                {t.hisably.landing.badge}
              </Badge>
            </StaggerItem>

            <StaggerItem>
              <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
                {t.hisably.landing.heroTitle1}
                <br />
                {t.hisably.landing.heroTitle2}
                <br />
                <span className="text-emerald-600 dark:text-emerald-400">
                  {t.hisably.landing.heroTitle3}
                </span>
              </h1>
            </StaggerItem>

            <StaggerItem>
              <p className="mt-7 max-w-lg text-lg leading-8 text-muted-foreground">
                {t.hisably.landing.heroSubtitle}
              </p>
            </StaggerItem>

            <StaggerItem className="mt-9 flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-xl bg-emerald-600 px-7 text-base font-semibold text-white shadow-xl shadow-emerald-900/15 transition-transform hover:scale-[1.02] hover:bg-emerald-700 active:scale-[0.98]"
              >
                <Link href={primaryHref}>
                  {user
                    ? t.hisably.landing.goToDashboard
                    : t.hisably.landing.startFree}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              {!user && (
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-xl px-7 text-base font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Link href={loginHref}>{t.hisably.landing.signIn}</Link>
                </Button>
              )}
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-12 rounded-xl px-6 text-base font-semibold"
              >
                <a href="#features">{t.hisably.landing.exploreFeatures}</a>
              </Button>
            </StaggerItem>

            <StaggerItem className="mt-9 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-500" />
                {t.hisably.landing.bullet1}
              </span>
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-500" />
                {t.hisably.landing.bullet2}
              </span>
            </StaggerItem>
          </StaggerContainer>

          {/* Dashboard preview */}
          <FadeInView delay={0.18} y={24} className="relative">
            <div className="absolute -inset-5 rounded-4xl bg-emerald-500/15 blur-2xl" />

            <FloatAmbient distance={7} duration={5.2}>
              <Card className="relative rounded-3xl border-border bg-card shadow-2xl shadow-emerald-950/10">
                <CardContent className="space-y-5 p-5 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {t.hisably.landing.previewEyebrow}
                      </p>
                      <h3 className="mt-1 text-xl font-bold">
                        {t.hisably.landing.previewTitle}
                      </h3>
                    </div>
                    <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-600 dark:text-emerald-400">
                      <Wallet className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-emerald-700 p-6 text-white dark:bg-emerald-800">
                    <p className="text-sm text-emerald-100">
                      {t.hisably.landing.netPosition}
                    </p>
                    <h2 className="mt-2 text-4xl font-bold">৳ 25,500</h2>
                    <p className="mt-3 text-sm text-emerald-100">
                      {t.hisably.landing.netPositionDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-border bg-background/60 p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ArrowDownLeft className="h-4 w-4 text-sky-500" />
                        {t.hisably.landing.moneyLent}
                      </div>
                      <h3 className="mt-3 text-2xl font-bold">৳ 45,000</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t.hisably.landing.totalReceivable}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-background/60 p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ArrowUpRight className="h-4 w-4 text-orange-500" />
                        {t.hisably.landing.moneyBorrowed}
                      </div>
                      <h3 className="mt-3 text-2xl font-bold">৳ 19,500</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t.hisably.landing.totalPayable}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="font-bold">
                        {t.hisably.landing.recentActivity}
                      </h4>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {t.hisably.landing.liveHistory}
                      </span>
                    </div>

                    {[
                      {
                        name: "Rahim",
                        type: t.hisably.status.INCOMING,
                        amount: "+৳ 2,000",
                        color: "text-emerald-600 dark:text-emerald-400",
                      },
                      {
                        name: "Karim",
                        type: t.hisably.status.BORROWED,
                        amount: "৳ 5,000",
                        color: "text-orange-600 dark:text-orange-400",
                      },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between border-t border-border py-3"
                      >
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {item.type}
                          </p>
                        </div>
                        <span className={`font-bold ${item.color}`}>
                          {item.amount}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-emerald-500/10 p-3 text-center text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {t.hisably.landing.sampleCaption}
                  </div>
                </CardContent>
              </Card>
            </FloatAmbient>
          </FadeInView>
        </div>
      </section>

      {/* Trust / Value strip */}
      <section className="border-y border-border bg-card px-6 py-10">
        <StaggerContainer className="mx-auto grid max-w-7xl gap-8 text-center sm:grid-cols-3">
          {[
            [t.hisably.landing.trust1Title, t.hisably.landing.trust1Sub],
            [t.hisably.landing.trust2Title, t.hisably.landing.trust2Sub],
            [t.hisably.landing.trust3Title, t.hisably.landing.trust3Sub],
          ].map(([title, subtitle]) => (
            <StaggerItem key={subtitle}>
              <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <FadeInView className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              {t.hisably.landing.featuresEyebrow}
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {t.hisably.landing.featuresTitle1}
              <br /> {t.hisably.landing.featuresTitle2}
            </h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              {t.hisably.landing.featuresSub}
            </p>
          </FadeInView>

          <StaggerContainer className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {t.hisably.landing.features.map((feature, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];

              return (
                <StaggerItem key={feature.title}>
                  <HoverLift y={-4} scale={1.015}>
                    <Card className="group h-full border-border bg-card transition duration-300 hover:border-emerald-500/40 hover:shadow-xl">
                      <CardContent className="p-7">
                        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white dark:text-emerald-400">
                          <Icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-xl font-bold">{feature.title}</h3>
                        <p className="mt-3 leading-7 text-muted-foreground">
                          {feature.description}
                        </p>
                      </CardContent>
                    </Card>
                  </HoverLift>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-y border-border bg-muted/40 px-6 py-24"
      >
        <div className="mx-auto max-w-7xl">
          <FadeInView className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              {t.hisably.landing.workflowEyebrow}
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {t.hisably.landing.workflowTitle1}
              <br /> {t.hisably.landing.workflowTitle2}
            </h2>
          </FadeInView>

          <StaggerContainer className="mt-16 grid gap-10 md:grid-cols-3">
            {t.hisably.landing.steps.map((step) => (
              <StaggerItem key={step.number}>
                <HoverLift y={-3} scale={1.01}>
                  <Card className="h-full border-border bg-card">
                    <CardContent className="p-8">
                      <span className="text-5xl font-black text-emerald-500/25">
                        {step.number}
                      </span>
                      <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                      <p className="mt-3 leading-7 text-muted-foreground">
                        {step.description}
                      </p>
                    </CardContent>
                  </Card>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Why Hisably */}
      <section id="about" className="px-6 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <FadeInView x={-18} y={0}>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              {t.hisably.landing.whyEyebrow}
            </span>
            <h2 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
              {t.hisably.landing.whyTitle1}
              <br />
              {t.hisably.landing.whyTitle2}
            </h2>
            <p className="mt-6 leading-8 text-muted-foreground">
              {t.hisably.landing.whySub}
            </p>

            <div className="mt-8 space-y-4">
              {t.hisably.landing.whyBullets.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-500/15 p-1 text-emerald-600 dark:text-emerald-400">
                    <Check className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </FadeInView>

          <FadeInView x={18} y={0} delay={0.1}>
            <HoverLift y={-3} scale={1.01}>
              <div className="rounded-3xl bg-emerald-700 p-8 text-white sm:p-12 dark:bg-emerald-900">
                <CircleDollarSign className="h-12 w-12 text-emerald-200" />
                <h3 className="mt-8 text-3xl font-extrabold">
                  {t.hisably.landing.promiseTitle1}
                  <br />
                  {t.hisably.landing.promiseTitle2}
                </h3>
                <p className="mt-5 leading-7 text-emerald-100">
                  {t.hisably.landing.promiseDesc}
                </p>
                <div className="mt-10 border-t border-white/20 pt-7">
                  <p className="text-sm text-emerald-100">
                    {t.hisably.landing.promiseLabel}
                  </p>
                  <p className="mt-2 text-xl font-bold">
                    {t.hisably.landing.promiseQuote}
                  </p>
                </div>
              </div>
            </HoverLift>
          </FadeInView>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <FadeInView y={20}>
          <div className="mx-auto max-w-7xl overflow-hidden rounded-4xl bg-emerald-900 px-7 py-16 text-center text-white sm:px-16">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-emerald-100">
              <Sparkles className="h-4 w-4" /> {t.hisably.landing.ctaBadge}
            </span>
            <h2 className="mx-auto mt-7 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
              {t.hisably.landing.ctaTitle1}
              <br /> {t.hisably.landing.ctaTitle2}
            </h2>
            <p className="mx-auto mt-5 max-w-xl leading-7 text-emerald-100/80">
              {t.hisably.landing.ctaSub}
            </p>
            <Button
              asChild
              size="lg"
              className="mt-9 h-12 rounded-xl bg-white px-8 text-base font-bold text-emerald-800 transition-transform hover:scale-[1.03] hover:bg-emerald-50 active:scale-[0.98]"
            >
              <Link href={primaryHref}>
                {user
                  ? t.hisably.landing.ctaBtnDashboard
                  : t.hisably.landing.ctaBtnFree}
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </FadeInView>
      </section>

      <footer className="border-t border-border bg-card px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <Link href="/hisably" className="flex items-center">
            <div className="relative h-9 w-32 overflow-hidden rounded-xl bg-white/95 px-2 py-1 shadow-xs ring-1 ring-emerald-500/15">
              <Image
                src={BRAND.hisablyLogo}
                alt="Hisably Logo"
                fill
                sizes="128px"
                className="object-contain p-1"
              />
            </div>
          </Link>

          <p className="text-sm text-muted-foreground">
            {t.hisably.landing.footerNotice}
          </p>

          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link
              href="/"
              className="hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {BRAND.name}
            </Link>
            <Link
              href="/auth/login"
              className="hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {t.nav.signIn}
            </Link>
            <Link
              href="/auth/register"
              className="hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {t.hisably.landing.footerRegister}
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default HisablyHome;
