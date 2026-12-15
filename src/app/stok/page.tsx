"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import {
  AlertTriangleIcon,
  BoxesIcon,
  CubeIcon,
  PlusIcon,
} from "@/components/ui/icons";
import {
  Button,
  Modal,
  Pagination,
  SearchBar,
  StatusBadge,
  SummaryCard,
} from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import {
  formatQuantity,
  getFruitTotalStock,
  getStockStatus,
  parseDecimalInput,
  roundQuantity,
  sanitizeDecimalInput,
} from "@/lib/format";
import type { Fruit, StockStatus } from "@/types";

const PAGE_SIZE = 6;

export default function PengelolaanStokPage() {
  const router = useRouter();
  const { fruits, updateFruitStock, globalSearch } = useStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua status" | StockStatus>(
    "Semua status"
  );
  const [page, setPage] = useState(1);

  // Update Stock Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFruitId, setSelectedFruitId] = useState<string>("");
  const [mode, setMode] = useState<"add" | "subtract" | "set">("add");
  const [amount, setAmount] = useState("10");
  const [stockError, setStockError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const totalStock = getFruitTotalStock(fruits);
  const lowFruits = fruits.filter(
    (f) => f.stock > 0 && f.stock <= f.minStock
  );
  const emptyFruits = fruits.filter((f) => f.stock <= 0);

  const filteredFruits = useMemo(() => {
    return fruits.filter((item) => {
      const status = getStockStatus(item.stock, item.minStock);
      const matchSearch =
        !effectiveSearch ||
        item.name.toLowerCase().includes(effectiveSearch);
      const matchStatus =
        statusFilter === "Semua status" || status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [fruits, effectiveSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredFruits.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedFruits = filteredFruits.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openUpdateModal = (fruit?: Fruit) => {
    setSelectedFruitId(fruit?.id ?? fruits[0]?.id ?? "");
    setMode("add");
    setAmount("10");
    setStockError("");
    setModalOpen(true);
  };

  const selectedFruit = fruits.find((f) => f.id === selectedFruitId);

  const previewNextStock = useMemo(() => {
    if (!selectedFruit) return 0;
    const val = parseDecimalInput(amount);
    if (mode === "add") return roundQuantity(selectedFruit.stock + val);
    if (mode === "subtract")
      return Math.max(0, roundQuantity(selectedFruit.stock - val));
    return val;
  }, [selectedFruit, mode, amount]);

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFruitId || isSaving) return;
    setStockError("");

    if (!amount.trim()) {
      setStockError("Jumlah stok wajib diisi.");
      return;
    }

    const val = parseDecimalInput(amount);
    if (!Number.isFinite(val) || val < 0) {
      setStockError("Jumlah stok tidak valid.");
      return;
    }

    if ((mode === "add" || mode === "subtract") && val <= 0) {
      setStockError("Jumlah perubahan stok harus lebih dari 0.");
      return;
    }

    if (mode === "subtract" && selectedFruit && val > selectedFruit.stock) {
      setStockError("Jumlah pengurangan melebihi stok saat ini.");
      return;
    }

    setIsSaving(true);
    try {
      const ok = await updateFruitStock(selectedFruitId, mode, val);
      if (ok) setModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell title="Pengelolaan Stok">
      <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-7">
        {/* 3 Summary Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SummaryCard
            label="Total Stok"
            value={`${formatQuantity(totalStock)} kg`}
            subtext={
              fruits.length === 0
                ? "Belum ada data buah"
                : `Tersebar pada ${fruits.length} jenis buah`
            }
            icon={<BoxesIcon size={18} />}
          />
          <SummaryCard
            label="Stok Menipis"
            value={`${lowFruits.length} jenis`}
            subtext="Di bawah batas minimum"
            subtextTone={
              fruits.length === 0
                ? "muted"
                : lowFruits.length > 0
                  ? "amber"
                  : "green"
            }
            icon={<AlertTriangleIcon size={18} />}
          />
          <SummaryCard
            label="Stok Habis"
            value={`${emptyFruits.length} jenis`}
            subtext={
              fruits.length === 0
                ? "Belum ada data stok"
                : emptyFruits.length > 0
                  ? `${emptyFruits.map((f) => f.name).join(", ")} perlu diisi ulang`
                  : "Tidak ada stok habis"
            }
            subtextTone={
              fruits.length === 0
                ? "muted"
                : emptyFruits.length > 0
                  ? "red"
                  : "green"
            }
            icon={<CubeIcon size={18} />}
          />
        </section>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Cari nama buah..."
            className="flex-1"
          />

          <div className="flex items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(
                  e.target.value as "Semua status" | StockStatus
                );
                setPage(1);
              }}
              className="h-10 rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm font-medium text-[#1D2D24] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 cursor-pointer"
            >
              <option value="Semua status">Semua status</option>
              <option value="Aman">Aman</option>
              <option value="Menipis">Menipis</option>
              <option value="Habis">Habis</option>
            </select>

            <Button onClick={() => openUpdateModal()}>
              <PlusIcon size={16} />
              <span>Update Stok</span>
            </Button>
          </div>
        </div>

        {/* Stock Table (tetap menampilkan kolom meskipun kosong) */}
        <div className="overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-[#F4F7F5] text-xs font-semibold text-[#64756B]">
                <tr>
                  <th className="px-5 py-3.5">Nama buah</th>
                  <th className="px-5 py-3.5">Stok</th>
                  <th className="px-5 py-3.5">Satuan</th>
                  <th className="px-5 py-3.5">Minimum stok</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Update terakhir</th>
                  <th className="px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {paginatedFruits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <p className="text-sm font-semibold text-[#14221A]">
                        {fruits.length === 0
                          ? "Belum ada data stok buah"
                          : "Buah tidak ditemukan"}
                      </p>
                      <p className="mt-1 text-xs text-[#6B7C72]">
                        {fruits.length === 0
                          ? "Tambahkan jenis buah terlebih dahulu di menu Data Buah untuk mulai mengelola stok."
                          : "Coba kata kunci atau filter status lainnya."}
                      </p>
                      <div className="mt-4 flex justify-center">
                        {fruits.length === 0 ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => router.push("/buah")}
                          >
                            Ke Menu Data Buah
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSearch("");
                              setStatusFilter("Semua status");
                              setPage(1);
                            }}
                          >
                            Reset Filter
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedFruits.map((fruit) => {
                    const status = getStockStatus(fruit.stock, fruit.minStock);
                    return (
                      <tr
                        key={fruit.id}
                        className="transition-colors hover:bg-[#FAFDFB]"
                      >
                        <td className="px-5 py-4 font-semibold text-[#14221A]">
                          {fruit.name}
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#14221A] tabular-nums">
                          {formatQuantity(fruit.stock)}
                        </td>
                        <td className="px-5 py-4 text-[#5A6B61]">
                          {fruit.unit}
                        </td>
                        <td className="px-5 py-4 text-[#5A6B61] tabular-nums">
                          {formatQuantity(fruit.minStock)} {fruit.unit}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge label={status} />
                        </td>
                        <td className="px-5 py-4 text-xs text-[#6E7E75] tabular-nums">
                          {fruit.updatedAt}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => openUpdateModal(fruit)}
                            className="text-xs font-semibold text-[#14613B] hover:underline cursor-pointer"
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredFruits.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Modal Update Stok */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Update Stok Buah"
        subtitle="Tambah, kurangi, atau atur jumlah stok buah terbaru."
      >
        {fruits.length === 0 ? (
          <div className="space-y-4 py-2 text-center">
            <p className="text-sm text-[#5A6B61]">
              Belum ada data buah yang tersedia untuk diperbarui stoknya.
            </p>
            <div className="flex justify-center gap-2.5">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Tutup
              </Button>
              <Button
                onClick={() => {
                  setModalOpen(false);
                  router.push("/buah");
                }}
              >
                Tambah Buah Dulu
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveStock} noValidate className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Pilih buah
              </label>
              <select
                value={selectedFruitId}
                onChange={(e) => setSelectedFruitId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white px-3 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
              >
                {fruits.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (Stok saat ini: {formatQuantity(f.stock)} {f.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Jenis pembaruan
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "add", label: "Tambah Stok" },
                    { id: "subtract", label: "Kurangi Stok" },
                    { id: "set", label: "Atur Manual" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMode(opt.id);
                      setStockError("");
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      mode === opt.id
                        ? "border-[#14613B] bg-[#E8F5EE] text-[#14613B]"
                        : "border-[#DCE4DF] bg-white text-[#526359] hover:bg-[#F5F8F6]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Jumlah ({selectedFruit?.unit ?? "kg"})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  setAmount(sanitizeDecimalInput(e.target.value));
                  if (stockError) setStockError("");
                }}
                placeholder="Contoh: 10 atau 2,75"
                className={`h-10 w-full rounded-xl border px-3.5 text-sm tabular-nums focus:outline-none focus:ring-2 ${
                  stockError
                    ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                    : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                }`}
              />
              {stockError && (
                <p className="mt-1 text-xs text-[#DC2626]">{stockError}</p>
              )}
              <p className="mt-1 text-[11px] text-[#7A8B81]">
                Bebas memasukkan angka hingga 2 angka di belakang koma (contoh: 0,25 atau 1,75).
              </p>
            </div>

            {selectedFruit && (
              <div className="flex items-center justify-between rounded-xl bg-[#F4F8F5] px-4 py-3 text-xs">
                <span className="text-[#5C6D63]">Perkiraan stok akhir</span>
                <span className="font-bold text-[#14613B] tabular-nums">
                  {formatQuantity(selectedFruit.stock)} {selectedFruit.unit} →{" "}
                  {formatQuantity(previewNextStock)} {selectedFruit.unit}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={isSaving}
                onClick={() => setModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" size="lg" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Spinner size="xs" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  "Simpan"
                )}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </AppShell>
  );
}
