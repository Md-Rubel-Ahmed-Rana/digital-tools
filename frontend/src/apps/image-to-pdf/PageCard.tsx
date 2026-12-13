"use client";

import React from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ImagePageItem } from "./types";

interface PageCardProps {
  item: ImagePageItem;
  index: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
  onTitleChange: (id: string, title: string) => void;
  onResetTitle: (id: string) => void;
  onRotate: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PageCard({
  item,
  index,
  total,
  isSelected,
  onSelect,
  onTitleChange,
  onResetTitle,
  onRotate,
  onMoveUp,
  onMoveDown,
  onRemove,
}: PageCardProps) {
  const isModified = item.title !== item.fileName;

  return (
    <Card
      onClick={onSelect}
      className={`cursor-pointer transition-all ${
        isSelected
          ? "border-blue-500 bg-blue-50/30 ring-2 ring-blue-500/20 shadow-sm dark:border-cyan-500 dark:bg-blue-950/30 dark:ring-cyan-500/20"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700"
      }`}
    >
      <CardContent className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {/* Thumbnail */}
          <div className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-28 dark:border-slate-700 dark:bg-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.previewUrl}
              alt={item.title || item.fileName}
              style={{ transform: `rotate(${item.rotation}deg)` }}
              className="max-h-full max-w-full object-contain transition-transform duration-200"
            />
            <Badge className="absolute top-1.5 left-1.5 bg-slate-900/85 text-white border-0 px-1.5 py-0 text-[10px] font-bold">
              Page {index + 1}
            </Badge>
            {item.rotation !== 0 && (
              <Badge className="absolute right-1.5 bottom-1.5 bg-cyan-600 text-white border-0 px-1.5 py-0 text-[10px]">
                {item.rotation}°
              </Badge>
            )}
          </div>

          {/* Details & Editable Page Title */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="max-w-[200px] truncate font-mono text-[11px] font-medium text-slate-700 dark:text-slate-200">
                  {item.fileName}
                </span>
                <span>•</span>
                <span>
                  {item.width} × {item.height}px
                </span>
                <span>•</span>
                <span>{formatBytes(item.sizeBytes)}</span>
              </div>

              {isSelected && (
                <Badge className="bg-blue-100 text-blue-800 border border-blue-200 text-[10px] dark:bg-blue-950 dark:text-cyan-300 dark:border-blue-800">
                  <Eye className="mr-1 h-3 w-3" />
                  Previewing
                </Badge>
              )}
            </div>

            <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <Label
                  htmlFor={`page-title-${item.id}`}
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  PDF Page {index + 1} Title
                </Label>
                {isModified && (
                  <button
                    type="button"
                    onClick={() => onResetTitle(item.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 dark:text-cyan-400 dark:hover:text-cyan-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset to filename
                  </button>
                )}
              </div>
              <Input
                id={`page-title-${item.id}`}
                value={item.title}
                onChange={(e) => onTitleChange(item.id, e.target.value)}
                placeholder={item.fileName}
                className="h-9 bg-white border-slate-200 text-sm font-medium text-slate-900 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-100"
              />
            </div>

            {/* Action Buttons */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 pt-0.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => onMoveUp(index)}
                  disabled={index === 0}
                  title="Move page up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  Up
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => onMoveDown(index)}
                  disabled={index === total - 1}
                  title="Move page down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  Down
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => onRotate(item.id)}
                  title="Rotate image 90 degrees clockwise"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Rotate
                </Button>
              </div>

              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => onRemove(item.id)}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
