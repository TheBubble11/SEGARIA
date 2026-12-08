"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ReceiptCard } from "@/components/pos/ReceiptCard";
import {
  AppleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BanknoteIcon,
  BasketIcon,
  CheckIcon,
  LeafIcon,
  MinusIcon,
  PlusIcon,
  PrinterIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  TrashIcon,
  UserIcon,
} from "@/components/ui/icons";
import {
  Button,
  EmptyStateCard,
  Modal,
  SearchBar,
  StatusBadge,
} from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import {
  formatQuantity,
  formatRupiah,
  parseDecimalInput,
  roundQuantity,
  sanitizeDecimalInput,
} from "@/lib/format";
import type {
  CartItem,
  Fruit,
  FruitCategory,
  PaymentMethod,
  Transaction,
} from "@/types";

const POS_CATEGORIES: ("Semua" | FruitCategory)[] = [
  "Semua",
  "Apel",
  "Jeruk",
  "Pisang",
  "Mangga",
  "Lainnya",
];

// Decorative crisp QR pattern (matching Prototype Page 8)
const QR_MATRIX = [
  "111111101011001111111",
  "100000100101101000001",
  "101110101110001011101",
  "101110100011001011101",
  "101110101001101011101",
  "100000100110001000001",
  "111111101010101111111",
  "000000001101000000000",
  "101101110010110110101",
  "011010001101001001010",
  "110111101011101110110",
  "001001010100010011001",
  "101110111010111010111",
  "000000001011010001010",
  "111111101100101011101",
  "100000100110010100110",
  "101110101001111011001",
  "101110101110100101110",
  "101110100011011010011",
  "100000101010100111001",
  "111111100101110101111",
];

function CartQuantityInput({
  itemName,
  value,
  onCommit,
}: {
  itemName: string;
  value: number;
  onCommit: (nextQty: number) => number | undefined;
}) {
  const [editingValue, setEditingValue] = useState<string | null>(null);
  const displayValue =
    editingValue !== null ? editingValue : formatQuantity(value);

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={`Jumlah ${itemName}`}
      title="Ketik jumlah bebas (maks. 2 angka di belakang koma, contoh: 1,25)"
      value={displayValue}
      onFocus={(e) => {
        setEditingValue(formatQuantity(value));
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const sanitized = sanitizeDecimalInput(e.target.value);
        setEditingValue(sanitized);
        const parsed = parseDecimalInput(sanitized);
        if (parsed > 0) {
          const applied = onCommit(parsed);
          if (applied !== undefined && applied < parsed) {
            setEditingValue(formatQuantity(applied));
          }
        }
      }}
      onBlur={() => {
        if (editingValue !== null) {
          const parsed = parseDecimalInput(editingValue);
          if (parsed > 0) {
            onCommit(parsed);
          }
          setEditingValue(null);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.currentTarget.blur();
        }
      }}
      className="h-7 w-16 rounded-lg border border-[#E3EAE5] bg-white px-1.5 text-center text-xs font-bold text-[#14221A] tabular-nums focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
    />
  );
}

export default function TransaksiPage() {
  const router = useRouter();
  const {
    fruits,
    transactions,
    settings,
    activeUser,
    createTransaction,
    showToast,
  } = useStore();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"Semua" | FruitCategory>("Semua");
  const [showAll, setShowAll] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Tunai");
  const [customerCash, setCustomerCash] = useState<string>("");

  // Checkout Modals & Receipt Preview State
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successTrx, setSuccessTrx] = useState<Transaction | null>(null);
  const [previewTrx, setPreviewTrx] = useState<Transaction | null>(null);

  const nextTrxCode = useMemo(() => {
    const num = transactions.length + 1;
    return `SGR-${String(num).padStart(5, "0")}`;
  }, [transactions.length]);

  const filteredFruits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fruits.filter((f) => {
      const matchSearch = !q || f.name.toLowerCase().includes(q);
      const matchCat = category === "Semua" || f.category === category;
      return matchSearch && matchCat;
    });
  }, [fruits, search, category]);

  const visibleFruits = showAll ? filteredFruits : filteredFruits.slice(0, 6);

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => sum + Math.round(item.price * item.quantity), 0),
    [cart]
  );
  const total = subtotal;
  const parsedCash = Number(customerCash.replace(/[^\d]/g, "")) || 0;
  const change = Math.max(0, parsedCash - total);
  const cashInsufficient =
    paymentMethod === "Tunai" && cart.length > 0 && parsedCash < total;

  const addToCart = (fruit: Fruit) => {
    if (fruit.stock <= 0) return;
    const step = fruit.unit === "kg" ? 0.5 : 1;
    const existing = cart.find((it) => it.fruitId === fruit.id);

    if (existing) {
      if (existing.quantity >= fruit.stock) {
        showToast(
          "Stok tidak mencukupi",
          `Maksimal stok ${fruit.name} tersisa ${formatQuantity(fruit.stock)} ${fruit.unit}.`,
          "error"
        );
        return;
      }
      const rawNext = roundQuantity(existing.quantity + step);
      const nextQty = roundQuantity(Math.min(rawNext, fruit.stock));
      if (rawNext > fruit.stock) {
        showToast(
          "Batas stok tercapai",
          `Jumlah ${fruit.name} disesuaikan ke sisa stok ${formatQuantity(fruit.stock)} ${fruit.unit}.`,
          "info"
        );
      }
      setCart((prev) =>
        prev.map((it) =>
          it.fruitId === fruit.id ? { ...it, quantity: nextQty } : it
        )
      );
      return;
    }

    setCart((prev) => [
      ...prev,
      {
        fruitId: fruit.id,
        name: fruit.name,
        price: fruit.price,
        unit: fruit.unit,
        quantity: roundQuantity(Math.min(step, fruit.stock)),
      },
    ]);
  };

  const adjustQuantity = (fruitId: string, delta: number) => {
    const fruit = fruits.find((f) => f.id === fruitId);
    const current = cart.find((item) => item.fruitId === fruitId);
    if (!current) return;

    const rawNext = roundQuantity(current.quantity + delta);

    if (delta > 0 && fruit) {
      if (current.quantity >= fruit.stock) {
        showToast(
          "Stok tidak mencukupi",
          `Stok ${fruit.name} tersisa ${formatQuantity(fruit.stock)} ${fruit.unit}.`,
          "error"
        );
        return;
      }
      if (rawNext > fruit.stock) {
        const clamped = roundQuantity(fruit.stock);
        showToast(
          "Batas stok tercapai",
          `Jumlah ${fruit.name} disesuaikan ke sisa stok ${formatQuantity(fruit.stock)} ${fruit.unit}.`,
          "info"
        );
        setCart((prev) =>
          prev.map((item) =>
            item.fruitId === fruitId ? { ...item, quantity: clamped } : item
          )
        );
        return;
      }
    }

    setCart((prev) =>
      prev
        .map((item) =>
          item.fruitId === fruitId ? { ...item, quantity: rawNext } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const setCartItemQuantity = (fruitId: string, nextQty: number) => {
    const fruit = fruits.find((f) => f.id === fruitId);
    const rounded = roundQuantity(nextQty);
    if (rounded <= 0) return undefined;

    if (fruit && rounded > fruit.stock) {
      const clamped = roundQuantity(fruit.stock);
      showToast(
        "Stok tidak mencukupi",
        `Maksimal stok ${fruit.name} tersisa ${formatQuantity(fruit.stock)} ${fruit.unit}.`,
        "error"
      );
      setCart((prev) =>
        prev.map((item) =>
          item.fruitId === fruitId ? { ...item, quantity: clamped } : item
        )
      );
      return clamped;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.fruitId === fruitId ? { ...item, quantity: rounded } : item
      )
    );
    return rounded;
  };

  const finalizeSale = async (method: PaymentMethod) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const items = cart.map((c) => ({
        fruitId: c.fruitId,
        name: c.name,
        unit: c.unit,
        price: c.price,
        quantity: c.quantity,
        subtotal: Math.round(c.price * c.quantity),
      }));

      const trx = await createTransaction({
        items,
        paymentMethod: method,
        amountPaid: method === "QRIS" ? total : parsedCash,
      });

      if (trx) {
        setQrisModalOpen(false);
        setSuccessTrx(trx);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayClick = () => {
    if (cart.length === 0 || isProcessing) return;
    if (paymentMethod === "QRIS" && !settings.enableQris) {
      showToast(
        "QRIS tidak aktif",
        "Metode pembayaran QRIS sedang dinonaktifkan di pengaturan toko.",
        "error"
      );
      return;
    }
    if (paymentMethod === "Tunai" && !settings.enableCash) {
      showToast(
        "Tunai tidak aktif",
        "Metode pembayaran Tunai sedang dinonaktifkan di pengaturan toko.",
        "error"
      );
      return;
    }
    if (paymentMethod === "QRIS") {
      setQrisModalOpen(true);
      return;
    }
    if (parsedCash < total) {
      showToast(
        "Uang pelanggan kurang",
        `Total belanja ${formatRupiah(total)}, periksa nominal pembayaran tunai.`,
        "error"
      );
      return;
    }
    void finalizeSale("Tunai");
  };

  const handleNewTransaction = () => {
    setCart([]);
    setCustomerCash("");
    setSuccessTrx(null);
    setPreviewTrx(null);
  };

  // ---- PREVIEW STRUK VIEW (Prototype Pages 9 & 15) ----
  if (previewTrx) {
    return (
      <AppShell hideTopBar>
        <div className="min-h-screen bg-[#F6F8F7] p-5 sm:p-8">
          <div className="mx-auto max-w-4xl">
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPreviewTrx(null)}
                  className="inline-flex items-center gap-2.5 text-xl font-bold text-[#14221A] hover:text-[#14613B] cursor-pointer"
                >
                  <ArrowLeftIcon size={20} />
                  <span>Preview Struk</span>
                </button>
                <div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleNewTransaction}
                  >
                    Transaksi Baru
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <ReceiptCard transaction={previewTrx} settings={settings} />

              <div className="no-print mt-5 w-full max-w-[380px]">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    window.print();
                  }}
                >
                  <PrinterIcon size={17} />
                  <span>Cetak Struk</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell hideTopBar>
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[1fr_390px]">
        {/* LEFT / CENTER: PRODUCT CATALOG */}
        <div className="flex flex-col p-4 sm:p-7">
          {/* POS Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#14221A]">
                Transaksi Penjualan
              </h1>
              <p className="mt-0.5 text-xs text-[#6B7C72]">
                Selasa, 27 Okt 2026
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EE] px-3 py-1.5 text-xs font-semibold text-[#14613B]">
              <UserIcon size={14} />
              <span>
                {activeUser.name.split(" ")[0]} • {activeUser.role}
              </span>
            </div>
          </div>

          {/* Search */}
          <div className="mt-5">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Cari nama buah..."
            />
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {POS_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#14613B] text-white shadow-xs"
                      : "border border-[#DCE4DF] bg-white text-[#4A5B51] hover:border-[#B6C9BD] hover:bg-[#F5F9F6]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          <div className="mt-5 flex-1">
            {fruits.length === 0 ? (
              <EmptyStateCard
                title="Belum ada produk buah"
                description="Tambahkan data buah terlebih dahulu agar produk dapat ditampilkan di halaman kasir."
                actionLabel="Tambah Data Buah"
                onAction={() => router.push("/buah")}
              />
            ) : visibleFruits.length === 0 ? (
              <EmptyStateCard
                title="Buah tidak ditemukan"
                description="Coba kata kunci atau kategori lainnya."
                actionLabel="Reset Filter"
                onAction={() => {
                  setSearch("");
                  setCategory("Semua");
                }}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleFruits.map((fruit) => {
                  const isOut = fruit.stock <= 0;
                  return (
                    <div
                      key={fruit.id}
                      className="flex flex-col rounded-2xl border border-[#E5EBE7] bg-white p-3.5 transition-shadow hover:shadow-sm"
                    >
                      <div className="overflow-hidden rounded-xl bg-[#ECECE8]">
                        {fruit.image ? (
                          <img
                            src={fruit.image}
                            alt={fruit.name}
                            className={`aspect-[4/3] w-full object-cover transition-transform duration-300 ${
                              isOut ? "opacity-60 grayscale-[30%]" : "hover:scale-[1.03]"
                            }`}
                          />
                        ) : (
                          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#EDF5F0] text-[#14613B]">
                            <AppleIcon size={34} />
                            <span className="mt-1.5 text-[11px] font-medium text-[#5A6B61]">
                              {fruit.category}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex-1">
                        <h3 className="text-sm font-bold text-[#14221A]">
                          {fruit.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-[#14613B] tabular-nums">
                          {formatRupiah(fruit.price)}/{fruit.unit}
                        </p>
                        <p
                          className={`mt-0.5 text-[11px] tabular-nums ${
                            isOut
                              ? "text-[#B91C1C]"
                              : fruit.stock <= fruit.minStock
                                ? "text-[#B45309]"
                                : "text-[#7A8B81]"
                          }`}
                        >
                          Stok {formatQuantity(fruit.stock)} {fruit.unit}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isOut}
                        onClick={() => addToCart(fruit)}
                        className={`mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          isOut
                            ? "cursor-not-allowed bg-[#ECEFED] text-[#8E9D94]"
                            : "cursor-pointer bg-[#EEF5F1] text-[#14613B] hover:bg-[#14613B] hover:text-white"
                        }`}
                      >
                        {isOut ? (
                          <span>Stok habis</span>
                        ) : (
                          <>
                            <PlusIcon size={14} />
                            <span>Tambah</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer Counter + Lihat lainnya */}
          {filteredFruits.length > 0 && (
            <div className="mt-5 flex items-center justify-between pt-2 text-xs">
              <span className="text-[#6E7E75]">
                Menampilkan {visibleFruits.length} dari {filteredFruits.length}{" "}
                buah
              </span>
              {filteredFruits.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="inline-flex items-center gap-1 font-semibold text-[#14613B] hover:underline cursor-pointer"
                >
                  <span>{showAll ? "Tampilkan ringkas" : "Lihat lainnya"}</span>
                  <ArrowRightIcon size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PANEL: KERANJANG (Prototype Page 7 & 24) */}
        <aside className="flex flex-col border-t border-[#E5EBE7] bg-white p-5 sm:p-6 xl:border-t-0 xl:border-l">
          {/* Cart Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-[#14221A]">
                  Keranjang
                </h2>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#E8F5EE] px-2 text-xs font-bold text-[#14613B] tabular-nums">
                  {cart.length}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#7A8B81] tabular-nums">
                No. Transaksi {nextTrxCode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCart([])}
              disabled={cart.length === 0}
              aria-label="Kosongkan keranjang"
              className="rounded-lg p-2 text-[#DC2626]/80 transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:opacity-30 cursor-pointer"
            >
              <TrashIcon size={17} />
            </button>
          </div>

          {/* Cart Items */}
          <div className="mt-5 flex-1 divide-y divide-[#EFF3F0] overflow-y-auto">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF5F1] text-[#14613B]">
                  <BasketIcon size={20} />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#14221A]">
                  Keranjang masih kosong
                </p>
                <p className="mt-1 text-xs text-[#7A8B81]">
                  Klik &ldquo;+ Tambah&rdquo; pada katalog buah di sebelah kiri.
                </p>
              </div>
            ) : (
              <>
                <p className="pb-3 text-[11px] text-[#7A8B81]">
                  Ketik jumlah bebas (maks. 2 angka belakang koma, contoh: 1,25) atau gunakan tombol −/+.
                </p>
                {cart.map((item) => {
                  const step = item.unit === "kg" ? 0.5 : 1;
                  const itemTotal = Math.round(item.price * item.quantity);
                  return (
                    <div key={item.fruitId} className="py-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#14221A]">
                          {item.name}
                        </span>
                        <span className="text-xs font-semibold text-[#14221A] tabular-nums">
                          {formatRupiah(item.price)}/{item.unit}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-xs text-[#6E7E75] tabular-nums">
                          {formatQuantity(item.quantity)} {item.unit}
                        </span>
                        <div className="inline-flex items-center gap-0.5 rounded-xl border border-[#DCE4DF] bg-[#F8FAF9] p-0.5">
                          <button
                            type="button"
                            onClick={() => adjustQuantity(item.fruitId, -step)}
                            aria-label={`Kurangi ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4D5E54] hover:bg-white hover:text-[#14613B] cursor-pointer"
                          >
                            <MinusIcon size={13} />
                          </button>
                          <CartQuantityInput
                            itemName={item.name}
                            value={item.quantity}
                            onCommit={(nextQty) =>
                              setCartItemQuantity(item.fruitId, nextQty)
                            }
                          />
                          <button
                            type="button"
                            onClick={() => adjustQuantity(item.fruitId, step)}
                            aria-label={`Tambah ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4D5E54] hover:bg-white hover:text-[#14613B] cursor-pointer"
                          >
                            <PlusIcon size={13} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 text-xs font-semibold text-[#14221A] tabular-nums">
                        Total: {formatRupiah(itemTotal)}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Totals & Payment Controls */}
          <div className="mt-4 space-y-4 border-t border-[#EBF0ED] pt-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6E7E75]">Subtotal</span>
                <span className="font-semibold text-[#14221A] tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-base font-medium text-[#5A6B61]">
                  Total
                </span>
                <span className="text-2xl font-bold tracking-tight text-[#14221A] tabular-nums">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            {/* Tunai-only inputs */}
            {paymentMethod === "Tunai" && (
              <>
                <div>
                  <label
                    htmlFor="uang-pelanggan"
                    className="mb-1.5 block text-xs font-semibold text-[#233329]"
                  >
                    Uang pelanggan
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-[#6B7C72]">
                      Rp
                    </span>
                    <input
                      id="uang-pelanggan"
                      type="text"
                      inputMode="numeric"
                      value={
                        customerCash
                          ? new Intl.NumberFormat("id-ID").format(parsedCash)
                          : ""
                      }
                      onChange={(e) =>
                        setCustomerCash(e.target.value.replace(/[^\d]/g, ""))
                      }
                      placeholder="0"
                      className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3.5 text-sm font-semibold text-[#14221A] tabular-nums focus:outline-none focus:ring-2 ${
                        cashInsufficient
                          ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15"
                          : "border-[#DCE4DF] focus:border-[#14613B] focus:ring-[#14613B]/15"
                      }`}
                    />
                  </div>
                  {cashInsufficient && (
                    <p className="mt-1 text-[11px] text-[#DC2626]">
                      Nominal kurang {formatRupiah(total - parsedCash)}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#F2F6F4] px-4 py-3.5">
                  <span className="text-sm font-medium text-[#5A6B61]">
                    Kembalian
                  </span>
                  <span className="text-lg font-bold text-[#14613B] tabular-nums">
                    {formatRupiah(change)}
                  </span>
                </div>
              </>
            )}

            {/* Metode Pembayaran */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[#233329]">
                Metode pembayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
                className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm font-medium text-[#14221A] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 cursor-pointer"
              >
                <option value="Tunai">Tunai</option>
                <option value="QRIS">QRIS</option>
              </select>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("QRIS")}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    paymentMethod === "QRIS"
                      ? "border-[#14613B] bg-[#EDF6F0] text-[#14613B]"
                      : "border-[#DCE4DF] bg-white text-[#5B6B62] hover:bg-[#F6F9F7]"
                  }`}
                >
                  <QrCodeIcon size={16} />
                  <span>QRIS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("Tunai")}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    paymentMethod === "Tunai"
                      ? "border-[#14613B] bg-[#EDF6F0] text-[#14613B]"
                      : "border-[#DCE4DF] bg-white text-[#5B6B62] hover:bg-[#F6F9F7]"
                  }`}
                >
                  <BanknoteIcon size={16} />
                  <span>Tunai</span>
                </button>
              </div>
            </div>

            <Button
              size="lg"
              disabled={cart.length === 0 || cashInsufficient || isProcessing}
              onClick={handlePayClick}
              className="w-full text-sm font-bold tracking-wide uppercase"
            >
              {isProcessing ? (
                <>
                  <Spinner size="xs" />
                  <span>MEMPROSES...</span>
                </>
              ) : (
                "BAYAR"
              )}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#7A8B81]">
              <ShieldCheckIcon size={14} className="text-[#14613B]" />
              <span>
                {paymentMethod === "Tunai"
                  ? "Pembayaran tunai"
                  : "Pembayaran QRIS"}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* QRIS MODAL (Prototype Page 8) */}
      <Modal
        open={qrisModalOpen}
        onClose={() => setQrisModalOpen(false)}
        hideHeader
        maxWidthClass="max-w-md"
      >
        <div className="text-center">
          <h2 className="text-xl font-bold text-[#14221A]">Pembayaran QRIS</h2>
          <p className="mt-1 text-xs text-[#73847A] tabular-nums">
            No. Transaksi {nextTrxCode}
          </p>

          {/* QR Card */}
          <div className="mt-5 rounded-2xl border border-[#E5EBE7] bg-white p-5">
            <div className="mb-4 flex items-center justify-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F5EE] text-[#14613B]">
                <LeafIcon size={19} />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[#14221A]">
                  {settings.qrisMerchantName || settings.storeName}
                </div>
                <div className="text-[11px] text-[#6E7E75]">
                  {settings.storeSubtitle}
                </div>
              </div>
            </div>

            {/* Clean SVG QR Code */}
            <div className="mx-auto inline-block rounded-xl bg-white p-2">
              <svg
                width="168"
                height="168"
                viewBox="0 0 21 21"
                className="text-[#14221A]"
                aria-label="Kode QR Pembayaran SEGARIA"
              >
                {QR_MATRIX.map((row, y) =>
                  row.split("").map((cell, x) =>
                    cell === "1" ? (
                      <rect
                        key={`${x}-${y}`}
                        x={x}
                        y={y}
                        width="1"
                        height="1"
                        fill="currentColor"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>

            <p className="mt-3 text-[11px] text-[#8A9990]">
              Contoh QR • Tidak untuk pembayaran
            </p>
          </div>

          {/* Total Box */}
          <div className="mt-4 rounded-2xl bg-[#F4F8F5] py-4">
            <div className="text-xs text-[#6B7C72]">Total transaksi</div>
            <div className="mt-1 text-2xl font-bold text-[#14221A] tabular-nums">
              {formatRupiah(total)}
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#6B7C72]">
            Buka aplikasi bank atau e-wallet, lalu scan kode QR. Pastikan nama
            toko dan total transaksi sesuai.
          </p>

          <div className="mt-3 flex justify-center">
            <StatusBadge label="Menunggu pembayaran" tone="amber" />
          </div>

          <div className="mt-5 space-y-2.5">
            <Button
              size="lg"
              className="w-full"
              disabled={isProcessing}
              onClick={() => void finalizeSale("QRIS")}
            >
              {isProcessing ? (
                <>
                  <Spinner size="xs" />
                  <span>Memproses Pembayaran...</span>
                </>
              ) : (
                "Konfirmasi Pembayaran QRIS"
              )}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => setQrisModalOpen(false)}
            >
              Kembali ke transaksi
            </Button>
          </div>
        </div>
      </Modal>

      {/* TRANSAKSI BERHASIL MODAL (Prototype Pages 5 & 11) */}
      <Modal
        open={Boolean(successTrx)}
        onClose={() => setSuccessTrx(null)}
        hideHeader
        maxWidthClass="max-w-md"
      >
        {successTrx && (
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F5EE] text-[#14613B]">
              <CheckIcon size={26} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-[#14221A]">
              Transaksi Berhasil
            </h2>
            <p className="mt-1 text-xs text-[#73847A] tabular-nums">
              No. Transaksi {successTrx.code}
            </p>

            <div className="mt-5 space-y-2.5 rounded-2xl bg-[#F5F8F6] p-4 text-left text-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#6B7C72]">Total</span>
                <span className="font-semibold text-[#14221A] tabular-nums">
                  {formatRupiah(successTrx.total)}
                </span>
              </div>

              {successTrx.paymentMethod === "Tunai" ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#6B7C72]">
                      Uang diterima
                    </span>
                    <span className="font-semibold text-[#14221A] tabular-nums">
                      {formatRupiah(successTrx.amountPaid)}
                    </span>
                  </div>
                  <div className="border-t border-[#E3EAE5] pt-2.5 flex items-center justify-between">
                    <span className="font-medium text-[#4D5E54]">
                      Kembalian
                    </span>
                    <span className="text-lg font-bold text-[#14613B] tabular-nums">
                      {formatRupiah(successTrx.change)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#6B7C72]">
                      Metode pembayaran
                    </span>
                    <span className="font-semibold text-[#14221A]">QRIS</span>
                  </div>
                  <div className="border-t border-[#E3EAE5] pt-2.5 flex items-center justify-between">
                    <span className="font-medium text-[#4D5E54]">
                      Status pembayaran
                    </span>
                    <span className="text-lg font-bold text-[#14613B]">
                      Lunas
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-5 space-y-2.5">
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  const target = successTrx;
                  setSuccessTrx(null);
                  setPreviewTrx(target);
                }}
              >
                <PrinterIcon size={17} />
                <span>Cetak Struk</span>
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={handleNewTransaction}
              >
                Transaksi Baru
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
