"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import {
  AppleIcon,
  ArrowRightIcon,
  BoxesIcon,
  ReceiptIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { StatusBadge, SummaryCard } from "@/components/ui/Primitives";
import { SalesBarChart } from "@/components/ui/SalesBarChart";
import { useStore } from "@/context/StoreContext";
import {
  formatQuantity,
  formatRupiah,
  getFruitTotalStock,
  getStockStatus,
} from "@/lib/format";
import { SALES_CHART_DATA } from "@/lib/mock-data";

export default function DashboardPage() {
  const { fruits, transactions } = useStore();
  const [period, setPeriod] = useState<"Harian" | "Mingguan" | "Bulanan">(
    "Mingguan"
  );

  const totalSales = useMemo(
    () => transactions.reduce((acc, t) => acc + t.total, 0),
    [transactions]
  );
  const trxCount = transactions.length;
  const avgTrx = trxCount > 0 ? Math.round(totalSales / trxCount) : 0;
  const availableTypes = fruits.filter((f) => f.stock > 0).length;
  const totalStock = getFruitTotalStock(fruits);
  const lowOrEmptyFruits = useMemo(
    () => fruits.filter((f) => f.stock <= f.minStock),
    [fruits]
  );

  // Masukkan total transaksi saat ini ke slot terakhir grafik jika sudah ada transaksi
  const chart = useMemo(() => {
    const base = SALES_CHART_DATA[period];
    if (totalSales === 0) return base;
    const points = base.points.map((pt, idx) =>
      idx === base.points.length - 1
        ? { ...pt, value: totalSales, transactions: trxCount, highlight: true }
        : pt
    );
    const maxVal = Math.max(base.maxVal, totalSales * 1.25);
    return { ...base, points, maxVal };
  }, [period, totalSales, trxCount]);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <AppShell title="Dashboard">
      <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-7">
        {/* 4 Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total Penjualan"
            value={formatRupiah(totalSales)}
            subtext={
              totalSales > 0
                ? "Diperbarui dari transaksi tercatat"
                : "Belum ada data penjualan"
            }
            subtextTone={totalSales > 0 ? "green" : "muted"}
            icon={<WalletIcon size={18} />}
          />
          <SummaryCard
            label="Transaksi"
            value={`${trxCount} transaksi`}
            subtext={`Rata-rata ${formatRupiah(avgTrx)}`}
            icon={<ReceiptIcon size={18} />}
          />
          <SummaryCard
            label="Jenis Buah"
            value={`${fruits.length} jenis`}
            subtext={`${availableTypes} jenis tersedia`}
            icon={<AppleIcon size={18} />}
          />
          <SummaryCard
            label="Stok Buah"
            value={`${formatQuantity(totalStock)} kg`}
            subtext={
              fruits.length === 0
                ? "Belum ada data stok"
                : `${lowOrEmptyFruits.length} jenis perlu diisi ulang`
            }
            subtextTone={
              fruits.length === 0
                ? "muted"
                : lowOrEmptyFruits.length > 0
                  ? "amber"
                  : "green"
            }
            icon={<BoxesIcon size={18} />}
          />
        </section>

        {/* Chart + Stok Menipis */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Grafik Penjualan */}
          <div className="rounded-2xl border border-[#E5EBE7] bg-white p-6 xl:col-span-2">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold text-[#14221A]">
                Grafik Penjualan
              </h2>
              <div className="inline-flex rounded-xl bg-[#F0F4F1] p-1">
                {(["Harian", "Mingguan", "Bulanan"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPeriod(tab)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      period === tab
                        ? "bg-white font-semibold text-[#14613B] shadow-xs"
                        : "text-[#63746A] hover:text-[#14221A]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <SalesBarChart points={chart.points} maxVal={chart.maxVal} />
          </div>

          {/* Stok Menipis */}
          <div className="flex flex-col rounded-2xl border border-[#E5EBE7] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#14221A]">
                Stok Menipis
              </h2>
              <Link
                href="/stok"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14613B] hover:underline"
              >
                <span>Lihat stok</span>
                <ArrowRightIcon size={13} />
              </Link>
            </div>
            <p className="mt-1 text-xs text-[#6B7C72]">
              Segera isi ulang agar tetap tersedia.
            </p>

            <div className="mt-5 flex-1 divide-y divide-[#EFF3F0]">
              {fruits.length === 0 ? (
                <div className="flex h-44 flex-col items-center justify-center text-center">
                  <p className="text-xs font-medium text-[#5A6B61]">
                    Belum ada data stok buah.
                  </p>
                  <p className="mt-1 text-[11px] text-[#8A9990]">
                    Stok buah yang menipis atau habis akan tampil di sini.
                  </p>
                </div>
              ) : lowOrEmptyFruits.length === 0 ? (
                <div className="flex h-44 items-center justify-center text-center text-xs text-[#6B7C72]">
                  Semua stok buah saat ini aman di atas batas minimum.
                </div>
              ) : (
                lowOrEmptyFruits.slice(0, 5).map((fruit) => {
                  const status = getStockStatus(fruit.stock, fruit.minStock);
                  return (
                    <div
                      key={fruit.id}
                      className="flex items-center justify-between py-3.5 first:pt-1 last:pb-0"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#14221A]">
                          {fruit.name}
                        </div>
                        <div className="mt-0.5 text-xs text-[#6E7E75]">
                          Sisa {formatQuantity(fruit.stock)} {fruit.unit}
                        </div>
                      </div>
                      <StatusBadge label={status} />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Transaksi Terbaru */}
        <section>
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14221A]">
              Transaksi Terbaru
            </h2>
            <Link
              href="/riwayat"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#14613B] hover:underline"
            >
              <span>Lihat semua</span>
              <ArrowRightIcon size={13} />
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#F4F7F5] text-xs font-semibold text-[#64756B]">
                  <tr>
                    <th className="px-5 py-3.5">No. Transaksi</th>
                    <th className="px-5 py-3.5">Waktu</th>
                    <th className="px-5 py-3.5">Kasir</th>
                    <th className="px-5 py-3.5">Jumlah Item</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F0]">
                  {recentTransactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-xs text-[#7A8B81]"
                      >
                        Belum ada transaksi tercatat. Transaksi terbaru akan
                        muncul di sini.
                      </td>
                    </tr>
                  ) : (
                    recentTransactions.map((trx) => (
                      <tr
                        key={trx.id}
                        className="transition-colors hover:bg-[#FAFDFB]"
                      >
                        <td className="px-5 py-4 font-semibold text-[#14221A] tabular-nums">
                          {trx.code}
                        </td>
                        <td className="px-5 py-4 text-[#5A6B61] tabular-nums">
                          {trx.time}
                        </td>
                        <td className="px-5 py-4 text-[#233329]">
                          {trx.cashier}
                        </td>
                        <td className="px-5 py-4 text-[#5A6B61]">
                          {trx.totalItems} item
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#14221A] tabular-nums">
                          {formatRupiah(trx.total)}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge label={trx.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
