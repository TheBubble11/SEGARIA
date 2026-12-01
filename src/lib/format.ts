import type { Fruit, StockStatus } from "@/types";

export function formatRupiah(amount: number, withPrefix = true): string {
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return withPrefix ? `Rp${formatted}` : formatted;
}

export function roundQuantity(qty: number): number {
  if (!Number.isFinite(qty)) return 0;
  return Math.round((qty + Number.EPSILON) * 100) / 100 || 0;
}

export function formatQuantity(qty: number): string {
  const rounded = roundQuantity(qty);
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded).replace(".", ",");
}

export function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/\./g, ",").replace(/[^\d,]/g, "");
  const firstComma = cleaned.indexOf(",");
  if (firstComma !== -1) {
    const intPart = cleaned.slice(0, firstComma);
    const decPart = cleaned
      .slice(firstComma + 1)
      .replace(/,/g, "")
      .slice(0, 2);
    const normalizedInt =
      intPart === "" ? "0" : intPart.replace(/^0+(?=\d)/, "");
    return `${normalizedInt},${decPart}`;
  }
  return cleaned.replace(/^0+(?=\d)/, "");
}

export function parseDecimalInput(raw: string): number {
  const normalized = raw.trim().replace(",", ".");
  if (!normalized || normalized === ".") return 0;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return roundQuantity(parsed);
}

export function getStockStatus(
  stock: number,
  minStock: number
): StockStatus {
  if (stock <= 0) return "Habis";
  if (stock <= minStock) return "Menipis";
  return "Aman";
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function getFruitTotalStock(fruits: Fruit[]): number {
  return roundQuantity(fruits.reduce((sum, item) => sum + item.stock, 0));
}

export function formatShortTimeNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}.${mm}`;
}
