"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowLeft,
  CheckCircle2,
  Download,
  Eraser,
  Eye,
  FileText,
  FolderPlus,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
  Stamp,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/apps/shared/Navbar";
import { Footer } from "@/apps/shared/Footer";
import { BRAND } from "@/apps/shared/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageCard } from "./PageCard";
import { PagePreviewCanvas } from "./PagePreviewCanvas";
import { generateBrandedPdf, triggerPdfDownload } from "./pdfGenerator";
import type {
  BrandFrameTheme,
  GeneratedPdfResult,
  ImagePageItem,
  OrientationMode,
  PageSizePreset,
  PdfExportSettings,
  WatermarkStyle,
} from "./types";

const DEFAULT_SETTINGS: PdfExportSettings = {
  pageSize: "fit",
  orientation: "auto",
  imageFit: "cover",
  marginPt: 24,
  watermarkStyle: "diagonal-tiled",
  watermarkOpacity: 0.18,
  outputFileName: "digital-tools-images.pdf",
  brandTheme: "ocean",
};

function getImageDimensions(
  url: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 1200,
        height: img.naturalHeight || 900,
      });
    img.onerror = () => resolve({ width: 1200, height: 900 });
    img.src = url;
  });
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageToPdf() {
  const [pages, setPages] = useState<ImagePageItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [settings, setSettings] = useState<PdfExportSettings>(DEFAULT_SETTINGS);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<GeneratedPdfResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pagesRef = useRef<ImagePageItem[]>([]);

  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      pagesRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
    };
  }, [previewPdfUrl]);

  const addFiles = useCallback(async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter(
      (f) =>
        f.type.startsWith("image/") ||
        /\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(f.name),
    );

    if (incoming.length === 0) {
      setStatusMessage({
        type: "error",
        text: "Please select valid image files (PNG, JPG, JPEG, WebP, GIF, BMP, or SVG).",
      });
      return;
    }

    const newItems: ImagePageItem[] = await Promise.all(
      incoming.map(async (file, idx) => {
        const previewUrl = URL.createObjectURL(file);
        const dims = await getImageDimensions(previewUrl);
        return {
          id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          fileName: file.name,
          title: file.name, // Default page title is the image filename
          previewUrl,
          width: dims.width,
          height: dims.height,
          sizeBytes: file.size,
          rotation: 0,
        };
      }),
    );

    setPages((prev) => [...prev, ...newItems]);
    setStatusMessage({
      type: "success",
      text: `Added ${newItems.length} image${newItems.length > 1 ? "s" : ""}. Each image is configured as its own PDF page.`,
    });
  }, []);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      void addFiles(e.dataTransfer.files);
    }
  };

  const handleTitleChange = (id: string, title: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, title } : p)));
  };

  const handleResetTitle = (id: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title: p.fileName } : p)),
    );
  };

  const handleRotate = (id: string) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, rotation: ((p.rotation + 90) % 360) as 0 | 90 | 180 | 270 }
          : p,
      ),
    );
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    if (selectedIndex === index) {
      setSelectedIndex(target);
    } else if (selectedIndex === target) {
      setSelectedIndex(index);
    }
  };

  const handleRemove = (id: string) => {
    setPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((p) => p.id !== id);
      setSelectedIndex((curr) => Math.max(0, Math.min(curr, next.length - 1)));
      return next;
    });
  };

  const handleClearAll = () => {
    pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPages([]);
    setSelectedIndex(0);
    setStatusMessage(null);
    setLastResult(null);
  };

  const handleSortByName = () => {
    setPages((prev) =>
      [...prev].sort((a, b) => a.fileName.localeCompare(b.fileName)),
    );
    setSelectedIndex(0);
  };

  const handleReverseOrder = () => {
    setPages((prev) => [...prev].reverse());
    setSelectedIndex(0);
  };

  const handleResetAllTitles = () => {
    setPages((prev) => prev.map((p) => ({ ...p, title: p.fileName })));
  };

  const handleStripExtensions = () => {
    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        title: p.title.replace(/\.[^/.]+$/, "") || p.fileName,
      })),
    );
  };

  const handleGenerate = async (mode: "download" | "preview") => {
    if (pages.length === 0) {
      setStatusMessage({
        type: "error",
        text: "Add at least one image first.",
      });
      return;
    }

    setIsGenerating(true);
    setStatusMessage(null);
    try {
      const result = await generateBrandedPdf(pages, settings);
      setLastResult(result);

      if (mode === "download") {
        triggerPdfDownload(result.bytes, result.fileName);
        setStatusMessage({
          type: "success",
          text: `Generated "${result.fileName}" (${result.pageCount} page${result.pageCount > 1 ? "s" : ""}, ${formatSize(result.sizeBytes)}) with Digital Tools branding & watermark.`,
        });
      } else {
        const copy = new Uint8Array(result.bytes.byteLength);
        copy.set(result.bytes);
        const blob = new Blob([copy.buffer], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setPreviewPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to generate PDF.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const safeSelectedIndex = Math.min(
    selectedIndex,
    Math.max(0, pages.length - 1),
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#060f1e] dark:text-slate-100">
      <Navbar />

      {/* Studio Header Strip */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#081326]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-cyan-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Home
                </Link>
                <span className="text-slate-300 dark:text-slate-700">/</span>
                <Badge className="bg-linear-to-r from-blue-600 to-cyan-500 text-white border-0 text-[11px]">
                  <Sparkles className="mr-1 h-3 w-3" />
                  Image to PDF Studio
                </Badge>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Convert Images to Branded, Watermarked PDF
              </h1>
              <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                Each image becomes a dedicated PDF page with an editable title
                (defaulting to the filename), {BRAND.name} header &amp; footer
                branding, and ownership watermark.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                1 Image = 1 Page
              </Badge>
              <Badge
                variant="outline"
                className="border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                Editable Page Titles
              </Badge>
              <Badge
                variant="outline"
                className="border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300"
              >
                <Stamp className="mr-1 h-3 w-3" />
                Digital Tools Watermark
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void addFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />

        {statusMessage && (
          <div
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              statusMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                : "border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-xs underline opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* LEFT: Upload Dropzone & Page Queue */}
          <div className="lg:col-span-7 space-y-6">
            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`group cursor-pointer rounded-2xl border-2 border-dashed transition-all ${
                isDragging
                  ? "border-cyan-500 bg-cyan-50/70 scale-[1.01] dark:bg-cyan-950/40"
                  : "border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/30 dark:border-slate-700 dark:bg-slate-900/75 dark:hover:border-cyan-500 dark:hover:bg-slate-900"
              } ${pages.length === 0 ? "p-12 text-center" : "p-5"}`}
            >
              {pages.length === 0 ? (
                <div className="mx-auto max-w-md space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20">
                    <ImagePlus className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Drop your images here, or click to browse
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Supports PNG, JPG, JPEG, WebP, GIF, BMP, and SVG. Every
                      image becomes one titled PDF page.
                    </p>
                  </div>
                  <Button
                    type="button"
                    className="bg-linear-to-r from-blue-600 to-cyan-500 text-white font-semibold"
                  >
                    <FolderPlus className="h-4 w-4" />
                    Select Images
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-cyan-400">
                      <ImagePlus className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Drop more images or click to add pages
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {pages.length} page{pages.length > 1 ? "s" : ""} ready
                        in queue
                      </p>
                    </div>
                  </div>
                  <Button type="button" size="sm" variant="outline">
                    <FolderPlus className="h-4 w-4" />
                    Add More
                  </Button>
                </div>
              )}
            </div>

            {/* Bulk Toolbar & Page Cards */}
            {pages.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/80">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600 dark:text-cyan-400" />
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      PDF Pages ({pages.length})
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleSortByName}
                    >
                      <ArrowDownUp className="h-3 w-3" />
                      Sort A–Z
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleReverseOrder}
                    >
                      Reverse
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleStripExtensions}
                      title="Remove .png/.jpg extensions from all page titles"
                    >
                      <Eraser className="h-3 w-3" />
                      Clean Titles
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleResetAllTitles}
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Titles
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={handleClearAll}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  {pages.map((item, index) => (
                    <PageCard
                      key={item.id}
                      item={item}
                      index={index}
                      total={pages.length}
                      isSelected={safeSelectedIndex === index}
                      onSelect={() => setSelectedIndex(index)}
                      onTitleChange={handleTitleChange}
                      onResetTitle={handleResetTitle}
                      onRotate={handleRotate}
                      onMoveUp={(i) => handleMove(i, -1)}
                      onMoveDown={(i) => handleMove(i, 1)}
                      onRemove={handleRemove}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Live Preview + Export & Brand Controls */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 space-y-5">
              <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                    Page Preview &amp; Export Settings
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-5">
                  <Tabs defaultValue="preview" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="preview">
                        Live Page Preview
                      </TabsTrigger>
                      <TabsTrigger value="settings">
                        PDF &amp; Watermark
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="preview" className="mt-4">
                      <PagePreviewCanvas
                        items={pages}
                        selectedIndex={safeSelectedIndex}
                        onSelectIndex={setSelectedIndex}
                        settings={settings}
                      />
                    </TabsContent>

                    <TabsContent value="settings" className="mt-4 space-y-4">
                      {/* Page Size & Orientation */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Page Size
                          </Label>
                          <Select
                            value={settings.pageSize}
                            onValueChange={(v) =>
                              setSettings((s) => ({
                                ...s,
                                pageSize: v as PageSizePreset,
                              }))
                            }
                          >
                            <SelectTrigger className="h-9 bg-white dark:bg-slate-950">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="fit">
                                Auto-Fit (Full Width)
                              </SelectItem>
                              <SelectItem value="a4">A4 (Standard)</SelectItem>
                              <SelectItem value="letter">US Letter</SelectItem>
                              <SelectItem value="legal">US Legal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Orientation
                          </Label>
                          <Select
                            value={settings.orientation}
                            disabled={settings.pageSize === "fit"}
                            onValueChange={(v) =>
                              setSettings((s) => ({
                                ...s,
                                orientation: v as OrientationMode,
                              }))
                            }
                          >
                            <SelectTrigger className="h-9 bg-white dark:bg-slate-950">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="auto">
                                Auto (Match Image)
                              </SelectItem>
                              <SelectItem value="portrait">Portrait</SelectItem>
                              <SelectItem value="landscape">
                                Landscape
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Image scaling is intentionally fixed to Fill Frame. */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Image Scaling
                        </Label>
                        <div className="flex h-9 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          Fill Frame · Center Crop
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                          Every image fills the printable area proportionally.
                          Extra edges are cropped; images are never stretched.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Header Theme
                        </Label>
                        <Select
                          value={settings.brandTheme}
                          onValueChange={(v) =>
                            setSettings((s) => ({
                              ...s,
                              brandTheme: v as BrandFrameTheme,
                            }))
                          }
                        >
                          <SelectTrigger className="h-9 bg-white dark:bg-slate-950">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ocean">Ocean Light</SelectItem>
                            <SelectItem value="midnight">
                              Midnight Navy
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Margin Slider */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Page Margins
                          </Label>
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {settings.marginPt} pt
                          </span>
                        </div>
                        <Slider
                          min={14}
                          max={44}
                          step={2}
                          value={[settings.marginPt]}
                          onValueChange={([val]) =>
                            setSettings((s) => ({ ...s, marginPt: val }))
                          }
                        />
                      </div>

                      <Separator />

                      {/* Ownership Watermark Controls */}
                      <div className="space-y-3 rounded-xl border border-blue-200/80 bg-blue-50/40 p-3.5 dark:border-blue-900 dark:bg-blue-950/30">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Stamp className="h-4 w-4 text-blue-700 dark:text-cyan-400" />
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              Digital Tools Ownership Watermark
                            </span>
                          </div>
                          <Badge className="bg-blue-600 text-white border-0 text-[10px]">
                            Active
                          </Badge>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Watermark Layout
                          </Label>
                          <Select
                            value={settings.watermarkStyle}
                            onValueChange={(v) =>
                              setSettings((s) => ({
                                ...s,
                                watermarkStyle: v as WatermarkStyle,
                              }))
                            }
                          >
                            <SelectTrigger className="h-9 bg-white dark:bg-slate-950">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="diagonal-tiled">
                                Diagonal Tiled + Center Logo
                              </SelectItem>
                              <SelectItem value="center-emblem">
                                Center Emblem + Diagonal Stamp
                              </SelectItem>
                              <SelectItem value="dual-stamp">
                                Ownership Corner + Center Diagonal
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                              Watermark Opacity
                            </Label>
                            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                              {Math.round(settings.watermarkOpacity * 100)}%
                            </span>
                          </div>
                          <Slider
                            min={10}
                            max={45}
                            step={1}
                            value={[
                              Math.round(settings.watermarkOpacity * 100),
                            ]}
                            onValueChange={([val]) =>
                              setSettings((s) => ({
                                ...s,
                                watermarkOpacity: val / 100,
                              }))
                            }
                          />
                        </div>
                      </div>

                      {/* Output Filename */}
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="pdf-filename"
                          className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Output PDF Filename
                        </Label>
                        <Input
                          id="pdf-filename"
                          value={settings.outputFileName}
                          onChange={(e) =>
                            setSettings((s) => ({
                              ...s,
                              outputFileName: e.target.value,
                            }))
                          }
                          placeholder="digital-tools-images.pdf"
                          className="h-9 bg-white text-sm dark:bg-slate-950"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>

                  <Separator />

                  {/* Export Buttons */}
                  <div className="space-y-2.5">
                    <Button
                      type="button"
                      size="lg"
                      disabled={pages.length === 0 || isGenerating}
                      onClick={() => void handleGenerate("download")}
                      className="w-full h-11 bg-linear-to-r from-blue-600 via-blue-600 to-cyan-500 text-white font-semibold shadow-md shadow-blue-500/20 hover:opacity-95"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Downloading PDF...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Download PDF
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      disabled={pages.length === 0 || isGenerating}
                      onClick={() => void handleGenerate("preview")}
                      className="w-full border-slate-200 dark:border-slate-700"
                    >
                      <Eye className="h-4 w-4" />
                      Inspect Real Generated PDF
                    </Button>

                    {lastResult && (
                      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                        Last export:{" "}
                        <span className="font-semibold">
                          {lastResult.fileName}
                        </span>{" "}
                        • {lastResult.pageCount} pages •{" "}
                        {formatSize(lastResult.sizeBytes)}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Real Generated PDF Modal Preview */}
      <Dialog
        open={Boolean(previewPdfUrl)}
        onOpenChange={(open) => {
          if (!open && previewPdfUrl) {
            URL.revokeObjectURL(previewPdfUrl);
            setPreviewPdfUrl(null);
          }
        }}
      >
        <DialogContent className="max-w-5xl h-[88vh] flex flex-col p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Generated PDF Preview — {lastResult?.fileName}
            </DialogTitle>
            <DialogDescription>
              Verify each titled page, Digital Tools header/footer branding, and
              ownership watermark before downloading.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            {previewPdfUrl && (
              <iframe
                src={previewPdfUrl}
                title="Generated PDF Preview"
                className="h-full w-full"
              />
            )}
          </div>
          {lastResult && (
            <div className="flex justify-end pt-2">
              <Button
                type="button"
                onClick={() =>
                  triggerPdfDownload(lastResult.bytes, lastResult.fileName)
                }
                className="bg-linear-to-r from-blue-600 to-cyan-500 text-white"
              >
                <Download className="h-4 w-4" />
                Download {lastResult.fileName}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
