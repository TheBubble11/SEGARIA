import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cn,
  formatDateIndonesia,
  formatRupiah,
  formatShortDate,
  generateInvoiceNumber,
  isValidEmail,
  isValidPassword,
  sleep,
  truncateText,
} from "@/lib/utils";

describe("utils.ts general helpers", () => {
  it("formatRupiah formats IDR currency string", () => {
    const formatted = formatRupiah(15000);
    assert.match(formatted, /Rp\s?15\.000/);
  });

  it("formatDateIndonesia and formatShortDate format ISO timestamps in id-ID", () => {
    const iso = "2026-10-27T07:30:00.000Z";
    assert.match(formatDateIndonesia(iso), /2026/);
    assert.match(formatShortDate(iso), /2026/);
  });

  it("generateInvoiceNumber pads sequence to 3 digits with INV-YYYYMMDD prefix", () => {
    const inv = generateInvoiceNumber(7);
    assert.match(inv, /^INV-\d{8}-007$/);
    assert.match(generateInvoiceNumber(125), /^INV-\d{8}-125$/);
  });

  it("isValidEmail validates standard email syntax", () => {
    assert.equal(isValidEmail("admin@segaria.com"), true);
    assert.equal(isValidEmail("invalid-email"), false);
    assert.equal(isValidEmail("a@b"), false);
    assert.equal(isValidEmail("user @segaria.com"), false);
  });

  it("isValidPassword checks minimum 6 characters", () => {
    assert.equal(isValidPassword("12345"), false);
    assert.equal(isValidPassword("123456"), true);
  });

  it("truncateText preserves short text and appends ellipsis when exceeding maxLength", () => {
    assert.equal(truncateText("Apel", 10), "Apel");
    assert.equal(truncateText("Apel Fuji Segar", 10), "Apel Fu...");
  });

  it("cn merges conditional class objects and ignores falsy entries", () => {
    assert.equal(
      cn("btn", { "btn-active": true, "btn-disabled": false }, null, undefined, false, "px-4"),
      "btn btn-active px-4"
    );
  });

  it("sleep resolves after specified milliseconds", async () => {
    const start = Date.now();
    await sleep(15);
    assert.ok(Date.now() - start >= 10);
  });
});
