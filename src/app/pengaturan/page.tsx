"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button, StatusBadge } from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import {
  formatQuantity,
  parseDecimalInput,
  sanitizeDecimalInput,
} from "@/lib/format";
import type { StoreSettings } from "@/types";

export default function PengaturanPage() {
  const { settings, updateSettings, lastSyncedAt, showToast } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [defaultMinStockInput, setDefaultMinStockInput] = useState(() =>
    formatQuantity(settings.defaultMinStock)
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!form.storeName.trim()) {
      showToast(
        "Nama toko kosong",
        "Nama toko wajib diisi sebelum menyimpan pengaturan.",
        "error"
      );
      return;
    }

    if (!form.enableCash && !form.enableQris) {
      showToast(
        "Metode pembayaran kosong",
        "Minimal satu metode pembayaran (Tunai atau QRIS) harus aktif.",
        "error"
      );
      return;
    }

    const parsedMinStock =
      defaultMinStockInput.trim() === ""
        ? 5
        : parseDecimalInput(defaultMinStockInput);
    const nextForm: StoreSettings = {
      ...form,
      storeName: form.storeName.trim(),
      defaultMinStock: parsedMinStock,
    };
    setForm(nextForm);
    setDefaultMinStockInput(formatQuantity(parsedMinStock));

    setIsSaving(true);
    try {
      await updateSettings(nextForm);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell title="Pengaturan">
      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informasi Toko */}
          <section className="rounded-2xl border border-[#E5EBE7] bg-white p-6">
            <div className="mb-5">
              <h2 className="text-base font-bold text-[#14221A]">
                Informasi Toko
              </h2>
              <p className="mt-0.5 text-xs text-[#6B7C72]">
                Identitas toko yang tampil di sidebar dan struk pembayaran.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                  Nama Toko
                </label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, storeName: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                  Subjudul / Tagline
                </label>
                <input
                  type="text"
                  value={form.storeSubtitle}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      storeSubtitle: e.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                  Alamat Toko
                </label>
                <input
                  type="text"
                  value={form.address}
                  placeholder="Masukkan alamat toko"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm placeholder:text-[#9AA8A0] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  value={form.phone}
                  placeholder="Masukkan nomor telepon"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm placeholder:text-[#9AA8A0] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                  Pesan Footer Struk
                </label>
                <textarea
                  rows={2}
                  value={form.receiptFooter}
                  placeholder="Contoh: Terima kasih telah berbelanja! Semoga harimu selalu segar."
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      receiptFooter: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#DCE4DF] px-3.5 py-2.5 text-sm placeholder:text-[#9AA8A0] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
                />
              </div>
            </div>
          </section>

          {/* Pengaturan Stok & Pembayaran */}
          <section className="rounded-2xl border border-[#E5EBE7] bg-white p-6">
            <div className="mb-5">
              <h2 className="text-base font-bold text-[#14221A]">
                Stok & Metode Pembayaran
              </h2>
              <p className="mt-0.5 text-xs text-[#6B7C72]">
                Atur batas peringatan stok menipis dan opsi pembayaran kasir.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                    Batas Minimum Stok Default
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={defaultMinStockInput}
                    onChange={(e) => {
                      const sanitized = sanitizeDecimalInput(e.target.value);
                      setDefaultMinStockInput(sanitized);
                      setForm((prev) => ({
                        ...prev,
                        defaultMinStock:
                          sanitized.trim() === ""
                            ? 5
                            : parseDecimalInput(sanitized),
                      }));
                    }}
                    placeholder="Contoh: 5 atau 2,5"
                    className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm tabular-nums focus:border-[#14613B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                    Nama Merchant QRIS
                  </label>
                  <input
                    type="text"
                    value={form.qrisMerchantName}
                    placeholder="Contoh: SEGARIA - Toko Buah"
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        qrisMerchantName: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm placeholder:text-[#9AA8A0] focus:border-[#14613B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-sm">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.lowStockAlertEnabled}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        lowStockAlertEnabled: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#14613B]"
                  />
                  <span className="text-[#233329]">
                    Aktifkan notifikasi stok menipis
                  </span>
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enableCash}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        enableCash: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#14613B]"
                  />
                  <span className="text-[#233329]">Pembayaran Tunai</span>
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enableQris}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        enableQris: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#14613B]"
                  />
                  <span className="text-[#233329]">Pembayaran QRIS</span>
                </label>
              </div>
            </div>
          </section>

          {/* Status Koneksi Backend */}
          <section className="rounded-2xl border border-[#DCE8E0] bg-[#F2F8F4] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#14221A]">
                  Status Integrasi Backend
                </h3>
                <p className="mt-0.5 text-xs text-[#546B5E]">
                  Aplikasi terhubung ke Next.js API Route Handlers dan database
                  Supabase PostgreSQL
                  {lastSyncedAt
                    ? ` (sinkron terakhir pukul ${lastSyncedAt}).`
                    : "."}
                </p>
              </div>
              <StatusBadge label="Terhubung (Supabase)" tone="green" />
            </div>
          </section>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              disabled={isSaving}
              onClick={() => {
                setForm(settings);
                setDefaultMinStockInput(formatQuantity(settings.defaultMinStock));
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Spinner size="xs" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                "Simpan Perubahan"
              )}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
