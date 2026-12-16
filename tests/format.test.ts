import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatQuantity,
  formatRupiah,
  formatShortTimeNow,
  getFruitTotalStock,
  getInitials,
  getStockStatus,
  parseDecimalInput,
  roundQuantity,
  sanitizeDecimalInput,
} from "@/lib/format";
import type { Fruit } from "@/types";

describe("format.ts utilities", () => {
  it("formatRupiah formats IDR without space by default and supports withPrefix=false", () => {
    assert.equal(formatRupiah(30000), "Rp30.000");
    assert.equal(formatRupiah(15499.6), "Rp15.500");
    assert.equal(formatRupiah(25000, false), "25.000");
    assert.equal(formatRupiah(0), "Rp0");
  });

  it("roundQuantity handles floating-point drift and non-finite inputs", () => {
    assert.equal(roundQuantity(0.1 + 0.2), 0.3);
    assert.equal(roundQuantity(1.256), 1.26);
    assert.equal(roundQuantity(Number.NaN), 0);
    assert.equal(roundQuantity(Number.POSITIVE_INFINITY), 0);
  });

  it("formatQuantity formats integers cleanly and uses comma for decimals", () => {
    assert.equal(formatQuantity(10), "10");
    assert.equal(formatQuantity(1.5), "1,5");
    assert.equal(formatQuantity(2.25), "2,25");
  });

  it("sanitizeDecimalInput strips invalid chars, converts dots, limits 2 decimal digits", () => {
    assert.equal(sanitizeDecimalInput("12.345"), "12,34");
    assert.equal(sanitizeDecimalInput("005,7a"), "5,7");
    assert.equal(sanitizeDecimalInput(",75"), "0,75");
    assert.equal(sanitizeDecimalInput("1,2,3"), "1,23");
    assert.equal(sanitizeDecimalInput("abc"), "");
  });

  it("parseDecimalInput parses Indonesian comma format and rejects negatives/empty", () => {
    assert.equal(parseDecimalInput("1,25"), 1.25);
    assert.equal(parseDecimalInput(" 2.5 "), 2.5);
    assert.equal(parseDecimalInput("."), 0);
    assert.equal(parseDecimalInput(""), 0);
    assert.equal(parseDecimalInput("-3,5"), 0);
  });

  it("getStockStatus classifies Habis, Menipis, and Aman accurately at boundaries", () => {
    assert.equal(getStockStatus(0, 5), "Habis");
    assert.equal(getStockStatus(-1, 5), "Habis");
    assert.equal(getStockStatus(5, 5), "Menipis");
    assert.equal(getStockStatus(0.5, 5), "Menipis");
    assert.equal(getStockStatus(5.01, 5), "Aman");
  });

  it("getInitials derives 2-letter uppercase initials with fallback", () => {
    assert.equal(getInitials(""), "SG");
    assert.equal(getInitials("   "), "SG");
    assert.equal(getInitials("Administrator"), "AD");
    assert.equal(getInitials("Sari Dewi Lestari"), "SD");
  });

  it("getFruitTotalStock sums fruit stocks with rounding", () => {
    const sample: Fruit[] = [
      {
        id: "1",
        name: "Apel",
        category: "Apel",
        price: 30000,
        unit: "kg",
        stock: 1.1,
        minStock: 5,
        updatedAt: "-",
      },
      {
        id: "2",
        name: "Mangga",
        category: "Mangga",
        price: 25000,
        unit: "kg",
        stock: 2.2,
        minStock: 5,
        updatedAt: "-",
      },
    ];
    assert.equal(getFruitTotalStock(sample), 3.3);
    assert.equal(getFruitTotalStock([]), 0);
  });

  it("formatShortTimeNow returns HH.MM pattern", () => {
    assert.match(formatShortTimeNow(), /^\d{2}\.\d{2}$/);
  });
});
