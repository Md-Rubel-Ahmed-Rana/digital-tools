"use client";

import React from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/apps/shared/brand";
import type { ImagePageItem, PdfExportSettings } from "./types";

interface PagePreviewCanvasProps {
  items: ImagePageItem[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  settings: PdfExportSettings;
}

export function PagePreviewCanvas({
  items,
  selectedIndex,
  onSelectIndex,
  settings,
}: PagePreviewCanvasProps) {
  const item = items[selectedIndex];
  const totalPages = items.length;

  if (!item) {
    return (
      <div className="flex aspect-[1/1.38] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-950/60">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Live PDF Page Preview</p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          Add images on the left to inspect each branded, watermarked PDF page here.
        </p>
      </div>
    );
  }

  const rotated = item.rotation === 90 || item.rotation === 270;
  const effW = rotated ? item.height : item.width;
  const effH = rotated ? item.width : item.height;
  const imgAspect = effW / Math.max(1, effH);
  const isFitMode = settings.pageSize === "fit";

  const isLandscape =
    !isFitMode &&
    (settings.orientation === "landscape" ||
      (settings.orientation === "auto" && imgAspect >= 1.5));

  const isMidnight = settings.brandTheme === "midnight";
  const opacity = Math.min(0.45, Math.max(0.1, settings.watermarkOpacity));
  const cleanUrl = BRAND.displayUrl;
  const pageTitle = item.title.trim() || item.fileName;

  return (
    <div className="space-y-3">
      {/* Page Switcher Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-800 text-xs dark:border-blue-800 dark:bg-blue-950/70 dark:text-cyan-300">
            Page {selectedIndex + 1} of {totalPages}
          </Badge>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {isFitMode
              ? "Auto-Fit Full Width"
              : `${isLandscape ? "Landscape" : "Portrait"} • ${settings.pageSize.toUpperCase()}`}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            disabled={selectedIndex <= 0}
            onClick={() => onSelectIndex(selectedIndex - 1)}
            aria-label="Previous page preview"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            disabled={selectedIndex >= totalPages - 1}
            onClick={() => onSelectIndex(selectedIndex + 1)}
            aria-label="Next page preview"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Simulated PDF Sheet */}
      <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-200/70 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/80">
        <div
          className={`relative flex w-full flex-col overflow-hidden rounded-md border border-slate-300 bg-white shadow-lg transition-all ${
            isFitMode
              ? "max-w-[360px]"
              : isLandscape
                ? "aspect-[1.414/1]"
                : "aspect-[1/1.414] max-w-[360px]"
          }`}
        >
          {/* Top Brand Header */}
          <div
            className={`flex items-center justify-between border-b-2 border-cyan-500 px-3 py-2 ${
              isMidnight ? "bg-[#0a1930] text-white" : "bg-[#f2f8ff] text-slate-900"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.logoCircular}
                alt="Digital Tools Logo"
                className="h-6 w-6 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11px] font-extrabold">{BRAND.name}</p>
                <p
                  className={`truncate text-[7.5px] font-medium ${
                    isMidnight ? "text-cyan-300" : "text-cyan-700"
                  }`}
                >
                  {BRAND.slogan}
                </p>
              </div>
            </div>
            <div className="text-right leading-tight shrink-0 pl-2">
              <p className="text-[8.5px] font-bold">
                Page {selectedIndex + 1} of {totalPages}
              </p>
              <p
                className={`text-[7.5px] ${
                  isMidnight ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {BRAND.url}
              </p>
            </div>
          </div>

          {/* Per-Page Editable Image Title Bar */}
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5">
            <span className="shrink-0 rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[7px] font-bold text-blue-800">
              PAGE {selectedIndex + 1} TITLE
            </span>
            <span className="truncate text-[10px] font-bold text-slate-800">
              {pageTitle}
            </span>
          </div>

          {/* Main Image Viewport + Watermark */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden bg-white"
            style={{ padding: `${Math.max(8, Math.round(settings.marginPt * 0.45))}px` }}
          >
            <div className="relative flex w-full items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50/40 p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt={pageTitle}
                style={{ transform: `rotate(${item.rotation}deg)` }}
                className={`w-full transition-transform duration-200 ${
                  isFitMode ? "max-h-[380px] object-contain" : "max-h-full"
                } ${
                  !isFitMode && settings.imageFit === "cover"
                    ? "h-full object-cover"
                    : "object-contain"
                }`}
              />

              {/* Ownership Watermark Overlay */}
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden select-none"
                style={{ opacity }}
              >
                {settings.watermarkStyle === "diagonal-tiled" && (
                  <div className="grid h-full w-full grid-cols-2 grid-rows-3 place-items-center">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="-rotate-30 text-center">
                        <p className="text-[11px] font-black tracking-widest text-blue-800">
                          {BRAND.watermarkText}
                        </p>
                        <p className="text-[7px] font-semibold text-cyan-800">{cleanUrl}</p>
                      </div>
                    ))}
                  </div>
                )}

                {settings.watermarkStyle === "center-emblem" && (
                  <div className="flex h-full w-full flex-col items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={BRAND.logoCircular}
                      alt=""
                      className="h-14 w-14 rounded-full opacity-75"
                    />
                    <p className="-rotate-20 mt-1 text-lg font-black tracking-widest text-blue-800">
                      {BRAND.watermarkText}
                    </p>
                    <p className="-rotate-20 text-[8px] font-bold text-cyan-800">
                      {BRAND.slogan} | {cleanUrl}
                    </p>
                  </div>
                )}

                {settings.watermarkStyle === "dual-stamp" && (
                  <div className="relative flex h-full w-full items-center justify-center">
                    <span className="absolute top-2 left-2 text-[7.5px] font-bold text-blue-800">
                      Verified Owner: {BRAND.name}
                    </span>
                    <p className="-rotate-25 text-sm font-black tracking-wider text-blue-800">
                      {BRAND.watermarkText} • {cleanUrl}
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={BRAND.logoCircular}
                      alt=""
                      className="absolute right-2 bottom-2 h-7 w-7 rounded-full"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Brand Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.logoRectangular}
                alt="Digital Tools"
                className="h-3.5 w-auto shrink-0 object-contain"
              />
              <span className="truncate text-[7px] text-slate-500">
                • {BRAND.url}
              </span>
            </div>
            <span className="shrink-0 text-[7px] font-bold text-blue-800">
              © {BRAND.name} | Page {selectedIndex + 1}/{totalPages}
            </span>
          </div>
        </div>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
        Ownership watermark &amp; brand frame are embedded on every PDF page.
      </p>
    </div>
  );
}
