"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BRAND } from "@/apps/shared/brand";
import { ThemeToggle } from "@/apps/shared/ThemeToggle";
import { LanguageToggle } from "@/apps/shared/LanguageToggle";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatMessage } from "@/i18n/types";
import { Button } from "@/components/ui/button";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

const AuthHeader = ({ title, subtitle }: AuthHeaderProps) => {
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-2 text-muted-foreground"
        >
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            {formatMessage(t.common.backTo, { target: BRAND.name })}
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      <div className="flex flex-col items-center space-y-3 text-center">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-primary/30">
            <Image
              src={BRAND.logoCircular}
              alt={`${BRAND.name} Logo`}
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
          <div className="text-left">
            <div className="text-lg font-extrabold tracking-tight text-foreground">
              {BRAND.name}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground">
              {t.auth.globalBadge}
            </div>
          </div>
        </Link>

        <div className="space-y-1.5 pt-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-medium text-secondary-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            {t.auth.httpOnlyBadge}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};

export default AuthHeader;
