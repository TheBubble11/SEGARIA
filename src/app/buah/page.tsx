"use client";

import React, { useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  AppleIcon,
  CheckIcon,
  FilterIcon,
  ImagePlusIcon,
  PlusIcon,
} from "@/components/ui/icons";
import {
  Button,
  Modal,
  Pagination,
  SearchBar,
  StatusBadge,
} from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import {
  formatQuantity,
  formatRupiah,
  getStockStatus,
  parseDecimalInput,
  sanitizeDecimalInput,
} from "@/lib/format";
import type { Fruit, FruitCategory, FruitUnit } from "@/types";

const CATEGORIES: ("Semua kategori" | FruitCategory)[] = [
  "Semua kategori",
  "Apel",
  "Jeruk",
  "Pisang",
  "Mangga",
  "Lainnya",
];

const UNITS: FruitUnit[] = ["kg", "sisir", "buah", "pack"];

const PAGE_SIZE = 7;

export default function DataBuahPage() {
  const {
    fruits,
    settings,
    addFruit,
    updateFruit,
    deleteFruit,
    globalSearch,
    showToast,
  } = useStore();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua kategori" | FruitCategory
  >("Semua kategori");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFruit, setEditingFruit] = useState<Fruit | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<FruitCategory | "">("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState<FruitUnit>("kg");
  const [stock, setStock] = useState("0");
  const [minStock, setMinStock] = useState("5");
  const [imagePreview, setImagePreview] = useState<string | undefined>(
    undefined
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete Confirmation Modal
  const [deletingFruit, setDeletingFruit] = useState<Fruit | null>(null);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filteredFruits = useMemo(() => {
    return fruits.filter((item) => {
      const matchSearch =
        !effectiveSearch ||
        item.name.toLowerCase().includes(effectiveSearch) ||
        item.category.toLowerCase().includes(effectiveSearch);
      const matchCat =
        selectedCategory === "Semua kategori" ||
        item.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [fruits, effectiveSearch, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredFruits.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedFruits = filteredFruits.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openAddModal = () => {
    setEditingFruit(null);
    setName("");
    setCategory("");
    setPrice("");
    setUnit("kg");
    setStock("0");
    setMinStock(formatQuantity(settings.defaultMinStock));
    setImagePreview(undefined);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (fruit: Fruit) => {
    setEditingFruit(fruit);
    setName(fruit.name);
    setCategory(fruit.category);
    setPrice(String(fruit.price));
    setUnit(fruit.unit);
    setStock(formatQuantity(fruit.stock));
    setMinStock(formatQuantity(fruit.minStock));
    setImagePreview(fruit.image);
    setFormErrors({});
    setModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      showToast(
        "Format foto tidak didukung",
        "Gunakan file gambar JPG, PNG, atau WEBP.",
        "error"
      );
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast(
        "Ukuran foto terlalu besar",
        "Maksimal ukuran foto adalah 2 MB.",
        "error"
      );
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nama buah wajib diisi.";
    if (!category) errs.category = "Pilih kategori buah.";
    const parsedPrice = Number(price);
    if (!price || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      errs.price = "Masukkan harga lebih dari 0.";
    }
    const parsedStock = stock.trim() === "" ? 0 : parseDecimalInput(stock);
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      errs.stock = "Stok tidak boleh negatif.";
    }
    const parsedMinStock =
      minStock.trim() === ""
        ? settings.defaultMinStock
        : parseDecimalInput(minStock);
    if (!Number.isFinite(parsedMinStock) || parsedMinStock < 0) {
      errs.minStock = "Minimum stok tidak boleh negatif.";
    }

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const payload = {
      name: name.trim(),
      category: category as FruitCategory,
      price: Math.round(parsedPrice),
      unit,
      stock: parsedStock,
      minStock: parsedMinStock,
      image: imagePreview,
    };

    setIsSaving(true);
    try {
      const ok = editingFruit
        ? await updateFruit(editingFruit.id, payload)
        : await addFruit(payload);

      if (ok) {
        setModalOpen(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("Semua kategori");
    setPage(1);
  };

  return (
    <AppShell title="Data Buah">
      <div className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-7">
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
            {/* Filter Dropdown (Prototype Page 30) */}
            <div className="relative">
              <Button
                variant="outline"
                onClick={() => setFilterOpen((v) => !v)}
                className={
                  selectedCategory !== "Semua kategori"
                    ? "border-[#14613B] bg-[#EDF6F0] text-[#14613B]"
                    : ""
                }
              >
                <FilterIcon size={15} />
                <span>
                  {selectedCategory === "Semua kategori"
                    ? "Filter"
                    : selectedCategory}
                </span>
              </Button>

              {filterOpen && (
                <div className="absolute right-0 z-20 mt-2 w-48 rounded-2xl border border-[#DCE4DF] bg-white p-1.5 shadow-xl">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setPage(1);
                          setFilterOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E8F5EE] text-[#14613B]"
                            : "text-[#26382E] hover:bg-[#F5F8F6]"
                        }`}
                      >
                        <span>{cat}</span>
                        {active && <CheckIcon size={14} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <Button onClick={openAddModal}>
              <PlusIcon size={16} />
              <span>Tambah Buah</span>
            </Button>
          </div>
        </div>

        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <h2 className="text-sm font-bold text-[#14221A]">
            Daftar Buah · {filteredFruits.length} jenis
          </h2>
          <span className="text-xs text-[#73847A]">
            {fruits.length > 0
              ? "Harga dan stok diperbarui hari ini"
              : "Belum ada data buah"}
          </span>
        </div>

        {/* Table (tetap menampilkan struktur kolom meskipun kosong) */}
        <div className="overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-[#F4F7F5] text-xs font-semibold text-[#64756B]">
                <tr>
                  <th className="px-5 py-3.5">Buah</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Harga</th>
                  <th className="px-5 py-3.5">Satuan</th>
                  <th className="px-5 py-3.5">Stok</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {paginatedFruits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <p className="text-sm font-semibold text-[#14221A]">
                        {fruits.length === 0
                          ? "Belum ada data buah"
                          : "Buah tidak ditemukan"}
                      </p>
                      <p className="mt-1 text-xs text-[#6B7C72]">
                        {fruits.length === 0
                          ? "Klik tombol + Tambah Buah untuk menambahkan buah pertama Anda."
                          : "Coba kata kunci atau kategori lainnya."}
                      </p>
                      <div className="mt-4 flex justify-center">
                        {fruits.length === 0 ? (
                          <Button size="sm" onClick={openAddModal}>
                            <PlusIcon size={14} />
                            <span>Tambah Buah</span>
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={resetFilters}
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
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            {fruit.image ? (
                              <img
                                src={fruit.image}
                                alt={fruit.name}
                                className="h-9 w-9 rounded-xl border border-[#E5EBE7] object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF5F0] text-[#14613B]">
                                <AppleIcon size={17} />
                              </div>
                            )}
                            <span className="font-semibold text-[#14221A]">
                              {fruit.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[#5A6B61]">
                          {fruit.category}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#14221A] tabular-nums">
                          {formatRupiah(fruit.price)}
                        </td>
                        <td className="px-5 py-3.5 text-[#5A6B61]">
                          {fruit.unit}
                        </td>
                        <td className="px-5 py-3.5 text-[#14221A] tabular-nums">
                          {formatQuantity(fruit.stock)} {fruit.unit}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge label={status} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5 text-xs font-semibold">
                            <button
                              type="button"
                              onClick={() => openEditModal(fruit)}
                              className="text-[#14613B] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingFruit(fruit)}
                              className="text-[#6B7C72] hover:text-[#DC2626] hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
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

      {/* Modal Tambah / Edit Buah (Prototype Pages 4 & 28) */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingFruit ? "Edit Buah" : "Tambah Buah"}
        subtitle={
          editingFruit
            ? "Perbarui informasi harga, satuan, atau stok buah."
            : "Lengkapi informasi buah baru."
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Photo Upload Slot */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#CBD6CF] bg-[#F4F8F5] text-[#6D7E74]">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview buah"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlusIcon size={22} />
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-[#14221A]">
                Foto buah
              </div>
              <div className="text-xs text-[#73847A]">
                JPG atau PNG, maks. 2 MB
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1 text-xs font-semibold text-[#14613B] hover:underline cursor-pointer"
              >
                Unggah foto
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Nama buah
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormErrors((prev) => ({ ...prev, name: "" }));
                }}
                placeholder="Apel Fuji"
                className={`h-10 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 ${
                  formErrors.name
                    ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                    : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                }`}
              />
              {formErrors.name && (
                <p className="mt-1 text-xs text-[#DC2626]">{formErrors.name}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as FruitCategory);
                  setFormErrors((prev) => ({ ...prev, category: "" }));
                }}
                className={`h-10 w-full rounded-xl border bg-white px-3 text-sm focus:outline-none focus:ring-2 ${
                  formErrors.category
                    ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                    : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                }`}
              >
                <option value="">Pilih kategori</option>
                <option value="Apel">Apel</option>
                <option value="Jeruk">Jeruk</option>
                <option value="Pisang">Pisang</option>
                <option value="Mangga">Mangga</option>
                <option value="Lainnya">Lainnya</option>
              </select>
              {formErrors.category && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {formErrors.category}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Harga
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A8B81]">
                  Rp
                </span>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setFormErrors((prev) => ({ ...prev, price: "" }));
                  }}
                  placeholder="0"
                  className={`h-10 w-full rounded-xl border pl-10 pr-3.5 text-sm tabular-nums focus:outline-none focus:ring-2 ${
                    formErrors.price
                      ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                      : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                  }`}
                />
              </div>
              {formErrors.price && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {formErrors.price}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Satuan
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as FruitUnit)}
                className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white px-3 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Stok
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={stock}
                onChange={(e) => {
                  setStock(sanitizeDecimalInput(e.target.value));
                  setFormErrors((prev) => ({ ...prev, stock: "" }));
                }}
                placeholder="Contoh: 12,75"
                className={`h-10 w-full rounded-xl border px-3.5 text-sm tabular-nums focus:outline-none focus:ring-2 ${
                  formErrors.stock
                    ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                    : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                }`}
              />
              {formErrors.stock ? (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {formErrors.stock}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#7A8B81]">
                  Maks. 2 angka di belakang koma (contoh: 10,25)
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Minimum stok
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={minStock}
                onChange={(e) => {
                  setMinStock(sanitizeDecimalInput(e.target.value));
                  setFormErrors((prev) => ({ ...prev, minStock: "" }));
                }}
                placeholder="Contoh: 5 atau 2,5"
                className={`h-10 w-full rounded-xl border px-3.5 text-sm tabular-nums focus:outline-none focus:ring-2 ${
                  formErrors.minStock
                    ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                    : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                }`}
              />
              {formErrors.minStock && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {formErrors.minStock}
                </p>
              )}
            </div>
          </div>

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
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingFruit)}
        onClose={() => {
          if (!isDeleting) setDeletingFruit(null);
        }}
        title="Hapus Data Buah?"
        subtitle={`Buah "${deletingFruit?.name ?? ""}" akan dihapus dari katalog SEGARIA.`}
        maxWidthClass="max-w-sm"
      >
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button
            variant="secondary"
            disabled={isDeleting}
            onClick={() => setDeletingFruit(null)}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            disabled={isDeleting}
            onClick={async () => {
              if (!deletingFruit || isDeleting) return;
              setIsDeleting(true);
              try {
                const ok = await deleteFruit(deletingFruit.id);
                if (ok) setDeletingFruit(null);
              } finally {
                setIsDeleting(false);
              }
            }}
          >
            {isDeleting ? (
              <>
                <Spinner size="xs" />
                <span>Menghapus...</span>
              </>
            ) : (
              "Hapus"
            )}
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}
