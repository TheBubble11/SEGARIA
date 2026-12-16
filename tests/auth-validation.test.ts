import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateLoginInput } from "@/lib/auth-validation";

describe("validateLoginInput (Auth Validation)", () => {
  it("returns EMPTY_CREDENTIALS when both identifier and password are empty", () => {
    const res = validateLoginInput("", "");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, "EMPTY_CREDENTIALS");
      assert.equal(res.error, "Email/Username dan Kata Sandi harus diisi");
    }
  });

  it("returns EMPTY_CREDENTIALS when inputs are undefined or whitespace-only", () => {
    const res = validateLoginInput(undefined, "   ");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, "EMPTY_CREDENTIALS");
    }
  });

  it("returns EMPTY_IDENTIFIER when identifier is empty but password is provided", () => {
    const res = validateLoginInput("   ", "admin123");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, "EMPTY_IDENTIFIER");
      assert.equal(res.error, "Email/Username harus diisi");
    }
  });

  it("returns EMPTY_PASSWORD when identifier is provided but password is empty or spaces", () => {
    const res = validateLoginInput("admin", "   ");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, "EMPTY_PASSWORD");
      assert.equal(res.error, "Kata Sandi harus diisi");
    }
  });

  it("returns EMAIL_NOT_FOUND when identifier has '@' with invalid email format", () => {
    const res = validateLoginInput("admin@segaria", "admin123");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, "EMAIL_NOT_FOUND");
      assert.equal(res.error, "Email/Username salah");
    }
  });

  it("normalizes valid email identifier to lowercase and extracts usernameCandidate", () => {
    const res = validateLoginInput("  Admin.Toko@Segaria.COM ", "secret123");
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.identifier, "Admin.Toko@Segaria.COM");
      assert.equal(res.email, "admin.toko@segaria.com");
      assert.equal(res.usernameCandidate, "admin.toko");
    }
  });

  it("returns EMAIL_NOT_FOUND when username contains whitespace", () => {
    const res = validateLoginInput("kasir utama", "kasir123");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, "EMAIL_NOT_FOUND");
      assert.equal(res.error, "Email/Username salah");
    }
  });

  it("appends @segaria.com domain when valid username without '@' is provided", () => {
    const res = validateLoginInput("  Kasir01 ", "kasir123");
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.identifier, "Kasir01");
      assert.equal(res.email, "kasir01@segaria.com");
      assert.equal(res.usernameCandidate, "kasir01");
    }
  });
});
