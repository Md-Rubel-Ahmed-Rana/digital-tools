"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AudioWaveform,
  Check,
  Clock,
  FileEdit,
  FileImage,
  FileText,
  Film,
  Layers,
  ScanText,
  Scissors,
  Search,
  Sparkles,
  Video,
  Wand2,
} from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DIGITAL_TOOLS_CATALOG,
  TOOL_CATEGORIES,
  type DigitalToolItem,
  type ToolCategory,
} from "@/apps/shared/tools-catalog";

const ICON_MAP: Record<DigitalToolItem["iconName"], React.ComponentType<{ className?: string }>> = {
  FileText,
  Image: FileImage,
  FileEdit,
  Wand2,
  ScanText,
  Video,
  Film,
  AudioWaveform,
  Layers,
  Scissors,
  Sparkles,
  FileImage,
};

export function ToolsDirectory() {
  const [category, setCategory] = useState<"all" | ToolCategory>("all");
  const [search, setSearch] = useState("");

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DIGITAL_TOOLS_CATALOG.filter((tool) => {
      const matchesCat = category === "all" || tool.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <section id="tools" className="bg-slate-50 py-20 dark:bg-[#060f1e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100 dark:bg-blue-950/80 dark:text-cyan-300 dark:border-blue-800">
              All-In-One Toolkit
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Explore the Digital Tools Suite
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Start right away with our live{" "}
              <Link href="/image-to-pdf" className="font-semibold text-blue-700 underline underline-offset-4 dark:text-cyan-400">
                Image to PDF Studio
              </Link>
              , and preview the upcoming converters, editors, and smart scanners joining the workspace.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tools (e.g. PDF, PNG, OCR, Video)..."
              className="h-11 bg-white pl-10 border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
              aria-label="Search digital tools"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <Tabs
          value={category}
          onValueChange={(val) => setCategory(val as "all" | ToolCategory)}
          className="w-full"
        >
          <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 bg-white p-1.5 border border-slate-200 rounded-xl shadow-xs dark:bg-slate-900 dark:border-slate-800">
            {TOOL_CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className="rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
              >
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Grid */}
        {filteredTools.length === 0 ? (
          <Card className="border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No tools matched &ldquo;{search}&rdquo;. Try clearing your search filter.
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => {
              const Icon = ICON_MAP[tool.iconName];
              const isLive = tool.status === "live";

              return (
                <Card
                  key={tool.id}
                  className={`group flex flex-col justify-between transition-all duration-200 ${
                    isLive
                      ? "border-blue-300 bg-white shadow-md shadow-blue-500/10 ring-1 ring-blue-500/20 hover:-translate-y-1 hover:shadow-xl dark:border-cyan-500/50 dark:bg-slate-900/90 dark:ring-cyan-500/20"
                      : "border-slate-200/90 bg-white/90 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700"
                  }`}
                >
                  <CardHeader className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                          isLive
                            ? "bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm"
                            : "bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700 dark:group-hover:text-cyan-300"
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-slate-200 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400"
                        >
                          {tool.categoryLabel}
                        </Badge>
                        {isLive ? (
                          <Badge className="bg-emerald-500/15 text-emerald-700 border border-emerald-300 font-semibold dark:text-emerald-300 dark:border-emerald-700">
                            Live Studio
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                          >
                            <Clock className="mr-1 h-3 w-3" />
                            Soon
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                      {tool.name}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {tool.shortDesc}
                    </p>
                    <ul className="space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                      {tool.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300"
                        >
                          <Check
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isLive ? "text-cyan-600 dark:text-cyan-400" : "text-slate-400 dark:text-slate-500"
                            }`}
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter className="pt-2">
                    {isLive ? (
                      <Button
                        asChild
                        className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold hover:opacity-95"
                      >
                        <Link href={tool.href}>
                          Open {tool.name}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        disabled
                        className="w-full border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-500"
                      >
                        In Active Roadmap
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
