"use client";

import React, { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  BasketIcon,
  DownloadIcon,
  ReceiptIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { DatePickerCard } from "@/components/ui/DatePicker";
import { Button, SummaryCard } from "@/components/ui/Primitives";
import { SalesBarChart } from "@/components/ui/SalesBarChart";
import { useStore } from "@/context/StoreContext";
import { buildSalesChartData, getTransactionDate } from "@/lib/analytics";
import { formatQuantity, formatRupiah, roundQuantity } from "@/lib/format";

type ReportTab = "Hari Ini" | "Minggu Ini" | "Bulan Ini" | "Custom";

const CHART_KEY_BY_TAB: Record<ReportTab, "Harian" | "Mingguan" | "Bulanan"> = {
  "Hari Ini": "Harian",
  "Minggu Ini": "Mingguan",
  "Bulan Ini": "Bulanan",
  Custom: "Mingguan",
};

const CHART_TITLE_BY_TAB: Record<ReportTab, string> = {
  "Hari Ini": "Penjualan Hari Ini",
  "Minggu Ini": "Penjualan Mingguan",
  "Bulan Ini": "Penjualan Bulanan",
  Custom: "Penjualan Periode Kustom",
};

export default function LaporanPenjualanPage() {
  const { fruits, transactions, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<ReportTab>("Minggu Ini");
  const [customPickerOpen, setCustomPickerOpen] = useState(false);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(7);
  const [customRange, setCustomRange] = useState<{
    start: Date;
    end: Date;
  } | null>(null);

  const periodTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter((trx) => {
      const dt = getTransactionDate(trx);
      if (!dt) return true;
      if (activeTab === "Hari Ini") {
        return (
          dt.getFullYear() === now.getFullYear() &&
          dt.getMonth() === now.getMonth() &&
          dt.getDate() === now.getDate()
        );
      }
      if (activeTab === "Minggu Ini") {
        const weekAgo = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 6
        );
        return dt >= weekAgo && dt <= now;
      }
      if (activeTab === "Bulan Ini") {
        return (
          dt.getFullYear() === now.getFullYear() &&
          dt.getMonth() === now.getMonth()
        );
      }
      if (customRange) {
        return dt >= customRange.start && dt <= customRange.end;
      }
      return true;
    });
  }, [transactions, activeTab, customRange]);

  const totalRevenue = useMemo(
    () => periodTransactions.reduce((sum, t) => sum + t.total, 0),
    [periodTransactions]
  );
  const totalTrx = periodTransactions.length;
  const totalItemsSold = useMemo(
    () => periodTransactions.reduce((sum, t) => sum + t.totalItems, 0),
    [periodTransactions]
  );
  const avgTrx = totalTrx > 0 ? Math.round(totalRevenue / totalTrx) : 0;

  const paymentSummary = useMemo(() => {
    if (totalTrx === 0) return "-";
    const tunaiCount = periodTransactions.filter(
      (t) => t.paymentMethod === "Tunai"
    ).length;
    const tunaiPct = Math.round((tunaiCount / totalTrx) * 100);
    const qrisPct = 100 - tunaiPct;
    if (qrisPct === 0) return `Tunai (100%)`;
    if (tunaiPct === 0) return `QRIS (100%)`;
    return `Tunai (${tunaiPct}%) • QRIS (${qrisPct}%)`;
  }, [periodTransactions, totalTrx]);

  const topProducts = useMemo(() => {
    const map = new Map<
      string,
      { name: string; qty: number; unit: string; revenue: number }
    >();
    periodTransactions.forEach((trx) => {
      trx.items.forEach((item) => {
        const existing = map.get(item.fruitId);
        if (existing) {
          existing.qty = roundQuantity(existing.qty + item.quantity);
          existing.revenue += item.subtotal;
        } else {
          map.set(item.fruitId, {
            name: item.name,
            qty: item.quantity,
            unit: item.unit,
            revenue: item.subtotal,
          });
        }
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [periodTransactions]);

  const chart = useMemo(
    () => buildSalesChartData(periodTransactions, CHART_KEY_BY_TAB[activeTab]),
    [activeTab, periodTransactions]
  );

  const handleExport = () => {
    const csvRows = [
      ["Periode", "Total Pendapatan", "Total Transaksi", "Item Terjual"],
      [activeTab, String(totalRevenue), String(totalTrx), String(totalItemsSold)],
    ];
    const csvContent = csvRows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-segaria-${activeTab.toLowerCase().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showToast(
      "Laporan berhasil diekspor",
      `File CSV laporan (${activeTab}) telah diunduh.`
    );
  };

  return (
    <AppShell title="Laporan Penjualan">
      <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-7">
        {/* Top Filter Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative inline-flex flex-wrap items-center rounded-xl bg-[#EEF2EF] p-1">
            {(["Hari Ini", "Minggu Ini", "Bulan Ini", "Custom"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setCustomPickerOpen(tab === "Custom");
                  }}
                  className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    activeTab === tab
                      ? "bg-white font-semibold text-[#14613B] shadow-xs"
                      : "text-[#63746A] hover:text-[#14221A]"
                  }`}
                >
                  {tab}
                </button>
              )
            )}

            {customPickerOpen && (
              <div className="absolute left-0 top-12 z-20">
                <DatePickerCard
                  mode="range"
                  rangeStart={rangeStart}
                  rangeEnd={rangeEnd}
                  onSelectRange={(s, e) => {
                    setRangeStart(s);
                    setRangeEnd(e);
                  }}
                  onSelectDateRange={(start, end) => {
                    setCustomRange({ start, end });
                  }}
                />
              </div>
            )}
          </div>

          <Button variant="secondary" onClick={handleExport}>
            <DownloadIcon size={16} />
            <span>Ekspor Laporan</span>
          </Button>
        </div>

        {/* 3 Summary KPI Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SummaryCard
            label="Total Pendapatan"
            value={formatRupiah(totalRevenue)}
            subtext={
              totalRevenue > 0
                ? "Diperbarui dari transaksi tercatat"
                : "Belum ada data pendapatan"
            }
            subtextTone={totalRevenue > 0 ? "green" : "muted"}
            icon={<WalletIcon size={18} />}
          />
          <SummaryCard
            label="Total Transaksi"
            value={String(totalTrx)}
            subtext={
              totalTrx > 0
                ? `${totalTrx} transaksi selesai`
                : "Belum ada transaksi"
            }
            icon={<ReceiptIcon size={18} />}
          />
          <SummaryCard
            label="Total Item Terjual"
            value={`${totalItemsSold} item`}
            subtext={`Dari ${fruits.length} jenis buah`}
            icon={<BasketIcon size={18} />}
          />
        </section>

        {/* Main Bar Chart */}
        <section className="rounded-2xl border border-[#E5EBE7] bg-white p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#14221A]">
              {CHART_TITLE_BY_TAB[activeTab]}
            </h2>
            <span className="text-xs text-[#73847A]">
              {activeTab === "Custom"
                ? `${rangeStart}–${rangeEnd} Oktober 2026`
                : chart.rangeLabel}
            </span>
          </div>

          <SalesBarChart
            points={chart.points}
            maxVal={chart.maxVal}
            height={200}
          />
        </section>

        {/* Bottom 2-Column Grid */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Produk Terlaris */}
          <div className="rounded-2xl border border-[#E5EBE7] bg-white p-6">
            <h2 className="text-base font-bold text-[#14221A]">
              Produk Terlaris
            </h2>
            <div className="mt-4 divide-y divide-[#EFF3F0]">
              {topProducts.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#7A8B81]">
                  Belum ada data produk terjual.
                </div>
              ) : (
                topProducts.map((prod) => (
                  <div
                    key={prod.name}
                    className="flex items-center justify-between py-3.5 first:pt-1 last:pb-0"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-sm font-semibold text-[#14221A]">
                        {prod.name}
                      </span>
                      <span className="text-xs text-[#7A8B81]">
                        {formatQuantity(prod.qty)} {prod.unit}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#14221A] tabular-nums">
                      {formatRupiah(prod.revenue)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Ringkasan Penjualan */}
          <div className="rounded-2xl border border-[#E5EBE7] bg-white p-6">
            <h2 className="text-base font-bold text-[#14221A]">
              Ringkasan Penjualan
            </h2>
            <div className="mt-4 divide-y divide-[#EFF3F0] text-sm">
              <div className="flex items-center justify-between py-3.5 first:pt-1">
                <span className="text-[#6B7C72]">Rata-rata transaksi</span>
                <span className="font-semibold text-[#14221A] tabular-nums">
                  {formatRupiah(avgTrx)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="text-[#6B7C72]">Hari terbaik</span>
                <span className="font-semibold text-[#14613B] tabular-nums">
                  {totalRevenue > 0
                    ? `Hari ini • ${formatRupiah(totalRevenue)}`
                    : "-"}
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5 last:pb-0">
                <span className="text-[#6B7C72]">Metode pembayaran</span>
                <span className="font-semibold text-[#14221A]">
                  {paymentSummary}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
