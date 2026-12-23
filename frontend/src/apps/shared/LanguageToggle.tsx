"use client";

import React from "react";
import { Languages } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t.common.languageLabel}
      className={cn(
        "inline-flex h-8 items-center rounded-lg border border-border bg-muted/60 p-0.5 text-xs font-semibold",
        className
      )}
    >
      <Languages className="mx-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground hidden sm:block" />
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={cn(
          "rounded-md px-2 py-1 transition-colors",
          locale === "en"
            ? "bg-background text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        aria-pressed={locale === "bn"}
        className={cn(
          "rounded-md px-2 py-1 transition-colors",
          locale === "bn"
            ? "bg-background text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        বাংলা
      </button>
    </div>
  );
}
