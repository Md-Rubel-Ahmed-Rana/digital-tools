"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Download,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  User as UserIcon,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useGetLoggedInUserQuery,
  useLogoutMutation,
} from "@/features/auth";
import { useLocale } from "@/i18n/LocaleProvider";
import { BRAND } from "./brand";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageToggle } from "./LanguageToggle";
import { usePwaInstall } from "./PwaProvider";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { canInstall, triggerInstall } = usePwaInstall();
  const { t } = useLocale();

  const { data: userData } = useGetLoggedInUserQuery();
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();
  const user = userData?.data;

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.allTools, href: "/#tools" },
    { label: t.nav.howItWorks, href: "/#how-it-works" },
    { label: t.nav.whyUs, href: "/#why-digital-tools" },
    { label: t.nav.faq, href: "/#faq" },
  ];

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      toast.success("Signed out successfully.");
      router.push("/");
    } catch {
      toast.error("Failed to sign out.");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-lg supports-[backdrop-filter]:bg-white/80 dark:border-slate-800/80 dark:bg-[#071224]/90 dark:supports-[backdrop-filter]:bg-[#071224]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label={`${BRAND.name} Home`}
        >
          <div className="relative h-10 w-36 overflow-hidden rounded-xl sm:w-40 dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-sm">
            <Image
              src={BRAND.logoRectangular}
              alt={`${BRAND.name} — ${BRAND.slogan}`}
              fill
              sizes="160px"
              className="object-contain object-left dark:object-center"
              priority
            />
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main Navigation"
        >
          {navLinks.map((item) => {
            const active = item.href === "/" && pathname === "/";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-cyan-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={user ? "/hisably/dashboard" : "/hisably"}
            className={`ml-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              pathname?.startsWith("/hisably")
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800"
                : "text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-800 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-emerald-300"
            }`}
          >
            {t.nav.hisably}
            <Badge className="border-0 bg-emerald-600 px-1.5 py-0 text-[10px] font-semibold text-white">
              {t.nav.live}
            </Badge>
          </Link>
          <Link
            href="/image-to-pdf"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              pathname === "/image-to-pdf"
                ? "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:ring-cyan-800"
                : "text-slate-700 hover:bg-cyan-50/70 hover:text-cyan-800 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-cyan-300"
            }`}
          >
            {t.nav.imageToPdf}
          </Link>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {canInstall && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void triggerInstall()}
              className="border-cyan-200 bg-cyan-50/70 text-cyan-800 hover:bg-cyan-100 dark:border-cyan-800/80 dark:bg-cyan-950/50 dark:text-cyan-300 dark:hover:bg-cyan-900/60"
            >
              <Download className="h-3.5 w-3.5" />
              {t.nav.installApp}
            </Button>
          )}
          <LanguageToggle />
          <ThemeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {user.profile_picture ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.profile_picture}
                      alt={user.name}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                  <span className="max-w-28 truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-0.5">
                    <span className="truncate text-sm font-semibold">
                      {user.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      @{user.username}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/hisably/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    {t.nav.hisablyDashboard}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/auth/profile">
                    <UserIcon className="h-4 w-4" />
                    {t.nav.accountProfile}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={loggingOut}
                  onClick={() => void handleLogout()}
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.signOut}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">
                  <LogIn className="h-3.5 w-3.5" />
                  {t.nav.signIn}
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-500/20 hover:opacity-95"
              >
                <Link href="/image-to-pdf">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.nav.imageToPdf}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1.5 lg:hidden">
          {canInstall && (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => void triggerInstall()}
              aria-label={t.nav.installApp}
              title={t.nav.installApp}
              className="border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-300"
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
          <LanguageToggle />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden dark:border-slate-800 dark:bg-[#071224]"
          >
            <div className="flex flex-col gap-1.5 px-4 py-4">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={user ? "/hisably/dashboard" : "/hisably"}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-2">
                  <Wallet className="h-4 w-4" />
                  {t.nav.hisablyFullTitle}
                </span>
                <Badge className="border-0 bg-emerald-600 text-[10px] text-white">
                  {t.nav.live}
                </Badge>
              </Link>
              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void triggerInstall();
                  }}
                  className="flex items-center justify-between rounded-lg border border-cyan-200 bg-cyan-50 px-3.5 py-2.5 text-sm font-semibold text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-300"
                >
                  <span>{t.nav.installFullApp}</span>
                  <Download className="h-4 w-4" />
                </button>
              )}
              <Link
                href="/image-to-pdf"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center justify-between rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-2.5 text-sm font-semibold text-white"
              >
                <span>{t.nav.launchImageToPdf}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {user ? (
                <>
                  <Link
                    href="/auth/profile"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {t.nav.accountProfile} ({user.name})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void handleLogout();
                    }}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    {t.nav.signOut}
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                      {t.nav.signIn}
                    </Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link
                      href="/auth/register"
                      onClick={() => setMobileOpen(false)}
                    >
                      {t.nav.createAccount}
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
