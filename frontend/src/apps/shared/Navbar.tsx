"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, Download, Menu, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BRAND } from "./brand";
import { ThemeToggle } from "./ThemeToggle";
import { usePwaInstall } from "./PwaProvider";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "All Tools", href: "/#tools" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Why Us", href: "/#why-digital-tools" },
  { label: "FAQ", href: "/#faq" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { canInstall, triggerInstall } = usePwaInstall();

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
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => {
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
            href="/image-to-pdf"
            className={`ml-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              pathname === "/image-to-pdf"
                ? "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:ring-cyan-800"
                : "text-slate-700 hover:bg-cyan-50/70 hover:text-cyan-800 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-cyan-300"
            }`}
          >
            Image to PDF
            <Badge className="bg-gradient-to-r from-blue-600 to-cyan-500 px-1.5 py-0 text-[10px] font-semibold text-white border-0">
              Live
            </Badge>
          </Link>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2 md:flex">
          {canInstall && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void triggerInstall()}
              className="border-cyan-200 bg-cyan-50/70 text-cyan-800 hover:bg-cyan-100 dark:border-cyan-800/80 dark:bg-cyan-950/50 dark:text-cyan-300 dark:hover:bg-cyan-900/60"
            >
              <Download className="h-3.5 w-3.5" />
              Install App
            </Button>
          )}
          <ThemeToggle />
          <Button
            asChild
            size="sm"
            className="bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-500/20 hover:opacity-95"
          >
            <Link href="/image-to-pdf">
              <Sparkles className="h-3.5 w-3.5" />
              Image to PDF
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          {canInstall && (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => void triggerInstall()}
              aria-label="Install App"
              title="Install App"
              className="border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-300"
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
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
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#071224]">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            {canInstall && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void triggerInstall();
                }}
                className="flex items-center justify-between rounded-lg border border-cyan-200 bg-cyan-50 px-3.5 py-2.5 text-sm font-semibold text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-300"
              >
                <span>Install Digital Tools App</span>
                <Download className="h-4 w-4" />
              </button>
            )}
            <Link
              href="/image-to-pdf"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center justify-between rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-2.5 text-sm font-semibold text-white"
            >
              <span>Launch Image to PDF Studio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
