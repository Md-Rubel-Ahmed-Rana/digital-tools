"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetLoggedInUserQuery,
  useLogoutMutation,
} from "@/features/auth";
import { AuthGuard } from "@/apps/auth/AuthGuard";
import { ThemeToggle } from "@/apps/shared/ThemeToggle";
import { LanguageToggle } from "@/apps/shared/LanguageToggle";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { BRAND } from "@/apps/shared/brand";
import { useLocale } from "@/i18n/LocaleProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PaymentFormDialog } from "./PaymentFormDialog";

interface HisablyShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function HisablyShell({
  title,
  subtitle,
  actions,
  children,
}: HisablyShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLocale();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const { data: userData } = useGetLoggedInUserQuery();
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();
  const user = userData?.data;

  const navItems = [
    {
      label: t.hisably.nav.dashboard,
      href: "/hisably/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: t.hisably.nav.borrowed,
      href: "/hisably/borrowed",
      icon: ArrowUpRight,
    },
    {
      label: t.hisably.nav.lent,
      href: "/hisably/lent",
      icon: ArrowDownLeft,
    },
    {
      label: t.hisably.nav.transactions,
      href: "/hisably/transactions",
      icon: History,
    },
    {
      label: t.hisably.nav.notes,
      href: "/hisably/notes",
      icon: BookOpen,
    },
    {
      label: t.hisably.nav.reports,
      href: "/hisably/reports",
      icon: BarChart3,
    },
    {
      label: t.hisably.nav.settings,
      href: "/hisably/settings",
      icon: Settings,
    },
  ];

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      toast.success("Signed out successfully.");
      router.push("/auth/login");
    } catch {
      toast.error("Failed to sign out.");
    }
  };

  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full max-w-full overflow-x-clip bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            <Link
              href="/hisably/dashboard"
              className="flex w-full items-center justify-between gap-2 rounded-xl focus:outline-none"
              aria-label="Hisably Dashboard"
            >
              <div className="relative h-10 w-36 overflow-hidden rounded-xl bg-white/95 px-2 py-1 shadow-xs ring-1 ring-emerald-500/15">
                <Image
                  src={BRAND.hisablyLogo}
                  alt="Hisably — Personal Debt & Loan Tracker"
                  fill
                  sizes="144px"
                  className="object-contain p-1"
                  priority
                />
              </div>
              <span className="shrink-0 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                BDT
              </span>
            </Link>
          </div>

          <div className="p-4">
            <Button
              onClick={() => setPaymentOpen(true)}
              className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              {t.hisably.recordPayment}
            </Button>
          </div>

          <nav
            className="flex-1 space-y-1 px-3 py-2"
            aria-label="Hisably Navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/hisably/dashboard" &&
                  pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hisably-active-nav"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-emerald-500/15"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10 truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-border p-3 space-y-1.5">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>{t.hisably.digitalToolsHome}</span>
            </Link>
            <Link
              href="/hisably"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{t.hisably.hisablyOverview}</span>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="w-full justify-start gap-3 rounded-xl px-3.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>
                {loggingOut ? t.hisably.signingOut : t.hisably.logout}
              </span>
            </Button>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-border bg-card/90 px-3 py-2 backdrop-blur-md sm:px-6">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 lg:hidden"
                onClick={() => setMobileMenuOpen((p) => !p)}
                aria-label="Toggle Hisably Menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
              <Link
                href="/hisably/dashboard"
                className="relative h-8 w-24 shrink-0 overflow-hidden rounded-lg bg-white/95 px-1.5 py-0.5 shadow-xs ring-1 ring-emerald-500/15 lg:hidden"
                aria-label="Hisably Dashboard"
              >
                <Image
                  src={BRAND.hisablyLogo}
                  alt="Hisably Logo"
                  fill
                  sizes="96px"
                  className="object-contain p-0.5"
                />
              </Link>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-muted-foreground md:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden sm:inline-flex"
                title={t.hisably.digitalToolsHome}
              >
                <Link href="/">
                  <Home className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{t.common.home}</span>
                </Link>
              </Button>

              <div className="hidden xl:flex items-center gap-2">{actions}</div>

              <LanguageToggle />
              <ThemeToggle />

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="hidden sm:inline-flex border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                title={t.hisably.logout}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {loggingOut ? t.hisably.signingOut : t.hisably.logout}
                </span>
              </Button>

              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      {user.profile_picture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.profile_picture}
                          alt={user.name}
                          className="h-5 w-5 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                          {user.name?.charAt(0).toUpperCase() || "U"}
                        </span>
                      )}
                      <span className="hidden max-w-24 truncate xl:inline">
                        {user.name}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="truncate font-semibold">
                          {user.name}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          @{user.username}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/hisably/settings">
                        <UserIcon className="h-4 w-4" />
                        {t.hisably.nav.settings}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/hisably">
                        <Sparkles className="h-4 w-4" />
                        {t.hisably.hisablyOverview}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/">
                        <Home className="h-4 w-4" />
                        {t.hisably.digitalToolsHome}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={loggingOut}
                      onClick={() => void handleLogout()}
                    >
                      <LogOut className="h-4 w-4" />
                      {t.hisably.logout}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </header>

          {/* Mobile Nav Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-b border-border bg-card lg:hidden"
              >
                <div className="px-4 py-3">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setPaymentOpen(true);
                      }}
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <Plus className="h-4 w-4" />
                      {t.hisably.recordPayment}
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                        <Home className="h-4 w-4" />
                        {t.common.home}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={loggingOut}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void handleLogout();
                      }}
                      className="border-destructive/30 text-destructive hover:bg-destructive/10"
                    >
                      <LogOut className="h-4 w-4" />
                      {t.hisably.logout}
                    </Button>
                  </div>
                  <nav className="grid grid-cols-2 gap-1.5">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active =
                        pathname === item.href ||
                        (item.href !== "/hisably/dashboard" &&
                          pathname?.startsWith(item.href));
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                            active
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Page Content */}
          <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 overflow-x-clip p-3 sm:p-6">
            {actions && (
              <div className="mb-4 flex flex-wrap items-center gap-2 xl:hidden">
                {actions}
              </div>
            )}
            <PageTransition key={pathname}>{children}</PageTransition>
          </main>
        </div>
      </div>

      <PaymentFormDialog open={paymentOpen} onOpenChange={setPaymentOpen} />
    </AuthGuard>
  );
}
