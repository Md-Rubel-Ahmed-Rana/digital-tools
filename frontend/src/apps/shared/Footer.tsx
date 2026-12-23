import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Sparkles, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BRAND } from "./brand";
import { DIGITAL_TOOLS_CATALOG } from "./tools-catalog";

export function Footer() {
  const pdfAndImageTools = DIGITAL_TOOLS_CATALOG.filter(
    (t) => t.category === "pdf" || t.category === "image" || t.category === "scanner"
  );
  const mediaTools = DIGITAL_TOOLS_CATALOG.filter(
    (t) => t.category === "video" || t.category === "audio"
  );

  return (
    <footer className="border-t border-slate-800 bg-[#071224] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full ring-2 ring-cyan-400/40">
                <Image
                  src={BRAND.logoCircular}
                  alt={`${BRAND.name} Emblem`}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <div className="text-xl font-bold tracking-tight text-white">
                  Digital <span className="text-cyan-400">Tools</span>
                </div>
                <div className="text-[11px] font-medium tracking-wider text-cyan-300/80 uppercase">
                  {BRAND.slogan}
                </div>
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              {BRAND.shortTagline} Built for everyday creators, students, designers, and teams who value speed and privacy.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge
                variant="outline"
                className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
              >
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                100% Client-Side
              </Badge>
              <Badge
                variant="outline"
                className="border-blue-500/30 bg-blue-500/10 text-blue-300"
              >
                <Globe className="mr-1 h-3.5 w-3.5" />
                {BRAND.displayUrl}
              </Badge>
            </div>
          </div>

          {/* Image, PDF & Scanner */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              PDF, Image & Scanner
            </h3>
            <ul className="space-y-2.5 text-sm">
              {pdfAndImageTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="inline-flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-300"
                  >
                    <span>{tool.name}</span>
                    {tool.status === "live" ? (
                      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                        Live
                      </span>
                    ) : (
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-500">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Video & Audio */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Video & Audio Suite
            </h3>
            <ul className="space-y-2.5 text-sm">
              {mediaTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="inline-flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-300"
                  >
                    <span>{tool.name}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-500">
                      Soon
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-slate-400 hover:text-cyan-300">
                  Homepage
                </Link>
              </li>
              <li>
                <Link href="/hisably" className="text-slate-400 hover:text-cyan-300">
                  Hisably Debt Tracker
                </Link>
              </li>
              <li>
                <Link href="/image-to-pdf" className="text-slate-400 hover:text-cyan-300">
                  Image to PDF Studio
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="text-slate-400 hover:text-cyan-300">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#why-digital-tools" className="text-slate-400 hover:text-cyan-300">
                  Privacy & Architecture
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="text-slate-400 hover:text-cyan-300">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-slate-800" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-slate-400 sm:flex-row">
          <p>{BRAND.ownershipNotice}</p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              Branded & Watermarked Output by <strong className="text-white">{BRAND.name}</strong> ({BRAND.displayUrl})
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
