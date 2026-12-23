import type { Locale } from "@/i18n/types";

export function roundTaka(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

export function isValidTakaInput(raw: string): boolean {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return false;
  return Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
}

export function formatBdt(taka: number, showSign = false): string {
  const value = roundTaka(taka || 0);
  const hasDecimals = Math.abs(toCents(value)) % 100 !== 0;
  const absFormatted = new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(value));

  if (value < 0) {
    return `-৳ ${absFormatted}`;
  }
  if (showSign && value > 0) {
    return `+৳ ${absFormatted}`;
  }
  return `৳ ${absFormatted}`;
}

export function formatShortDate(
  dateInput?: string | Date | null,
  locale: Locale = "en"
): string {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale === "bn" ? "bn-BD" : undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(
  dateInput?: string | Date | null,
  locale: Locale = "en"
): string {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(locale === "bn" ? "bn-BD" : undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toDateInputValue(dateInput?: string | Date | null): string {
  if (!dateInput) {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().slice(0, 10);
  }
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank Transfer",
  MOBILE_BANKING: "Mobile Banking",
  CARD: "Card",
  OTHER: "Other",
};
