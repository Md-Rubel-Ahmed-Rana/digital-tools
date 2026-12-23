"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";
import { useGetLoggedInUserQuery } from "@/features/auth";
import { useLocale } from "@/i18n/LocaleProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLocale();
  const { data, isLoading, isFetching, isError } = useGetLoggedInUserQuery();

  const user = data?.data;
  const checking = isLoading || (isFetching && !user);

  useEffect(() => {
    if (!checking && (isError || !user)) {
      const target = pathname
        ? `/auth/login?redirect=${encodeURIComponent(pathname)}`
        : "/auth/login";
      router.replace(target);
    }
  }, [checking, isError, user, pathname, router]);

  if (checking) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="w-full max-w-md border-border bg-card text-center">
          <CardHeader className="items-center space-y-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Lock className="h-6 w-6" />
            </div>
            <CardTitle>{t.auth.authRequiredTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t.auth.authRequiredDesc}
            </p>
            <Button asChild className="w-full">
              <Link
                href={
                  pathname
                    ? `/auth/login?redirect=${encodeURIComponent(pathname)}`
                    : "/auth/login"
                }
              >
                <LogIn className="h-4 w-4" />
                {t.auth.signInToContinue}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
