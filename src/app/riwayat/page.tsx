"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ReceiptCard } from "@/components/pos/ReceiptCard";
import { CalendarIcon, PrinterIcon } from "@/components/ui/icons";
import { DatePickerCard } from "@/components/ui/DatePicker";
import {
  Button,
  Modal,
  Pagination,
  SearchBar,
  StatusBadge,
} from "@/components/ui/Primitives";
import { useStore } from "@/context/StoreContext";
import { getTransactionDate } from "@/lib/analytics";
import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/types";

const PAGE_SIZE = 7;

export default function RiwayatTransaksiPage() {
  const router = useRouter();
  const { transactions, settings, globalSearch } = useStore();

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [dateOpen, setDateOpen] = useState(false);
  const [cashierFilter, setCashierFilter] = useState("Semua kasir");
  const [page, setPage] = useState(1);
  const [detailTrx, setDetailTrx] = useState<Transaction | null>(null);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const cashiers = useMemo(() => {
    const names = Array.from(new Set(transactions.map((t) => t.cashier)));
    return ["Semua kasir", ...names];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((trx) => {
      const matchSearch =
        !effectiveSearch ||
        trx.code.toLowerCase().includes(effectiveSearch) ||
        trx.cashier.toLowerCase().includes(effectiveSearch);
      const matchCashier =
        cashierFilter === "Semua kasir" || trx.cashier === cashierFilter;
      let matchDate = true;
      if (selectedDate) {
        const dt = getTransactionDate(trx);
        matchDate = Boolean(
          dt &&
            dt.getFullYear() === selectedDate.getFullYear() &&
            dt.getMonth() === selectedDate.getMonth() &&
            dt.getDate() === selectedDate.getDate()
        );
      }
      return matchSearch && matchCashier && matchDate;
    });
  }, [transactions, effectiveSearch, cashierFilter, selectedDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginated = filteredTransactions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const totalRevenue = transactions.reduce((acc, t) => acc + t.total, 0);

  return (
    <AppShell title="Riwayat Transaksi">
      <div className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-7">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Cari nomor transaksi..."
            className="flex-1"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Picker Popover */}
            <div className="relative flex items-center gap-1.5">
              <Button
                variant="outline"
                onClick={() => setDateOpen((v) => !v)}
              >
                <CalendarIcon size={15} className="text-[#14613B]" />
                <span>
                  {selectedDate
                    ? selectedDate.toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Pilih tanggal"}
                </span>
              </Button>
              {selectedDate && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedDate(null);
                    setPage(1);
                  }}
                >
                  Reset
                </Button>
              )}

              {dateOpen && (
                <div className="absolute right-0 top-11 z-20">
                  <DatePickerCard
                    mode="single"
                    selectedDay={selectedDate?.getDate()}
                    selectedMonth={selectedDate?.getMonth()}
                    selectedYear={selectedDate?.getFullYear()}
                    onSelectDate={(d) => {
                      setSelectedDate(d);
                      setPage(1);
                      setDateOpen(false);
                    }}
                  />
                </div>
              )}
            </div>

            <select
              value={cashierFilter}
              onChange={(e) => {
                setCashierFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm font-medium text-[#1D2D24] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 cursor-pointer"
            >
              {cashiers.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Header Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <h2 className="text-sm font-bold text-[#14221A]">Semua Transaksi</h2>
          <span className="text-xs text-[#6E7E75] tabular-nums">
            {filteredTransactions.length} transaksi • {formatRupiah(totalRevenue)}
          </span>
        </div>

        {/* Table (tetap menampilkan kolom meskipun kosong) */}
        <div className="overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-[#F4F7F5] text-xs font-semibold text-[#64756B]">
                <tr>
                  <th className="px-5 py-3.5">No. Transaksi</th>
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5">Kasir</th>
                  <th className="px-5 py-3.5">Jumlah Item</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <p className="text-sm font-semibold text-[#14221A]">
                        Belum ada transaksi
                      </p>
                      <p className="mt-1 text-xs text-[#6B7C72]">
                        Transaksi yang selesai akan muncul di sini.
                      </p>
                      <div className="mt-4 flex justify-center">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => router.push("/transaksi")}
                        >
                          Mulai Transaksi
                        </Button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((trx) => (
                    <tr
                      key={trx.id}
                      className="transition-colors hover:bg-[#FAFDFB]"
                    >
                      <td className="px-5 py-4 font-semibold text-[#14221A] tabular-nums">
                        {trx.code}
                      </td>
                      <td className="px-5 py-4 text-[#5A6B61] tabular-nums">
                        {trx.date}, {trx.time}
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
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setDetailTrx(trx)}
                          className="text-xs font-semibold text-[#14613B] hover:underline cursor-pointer"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredTransactions.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Modal Detail Transaksi (Preview Struk) */}
      <Modal
        open={Boolean(detailTrx)}
        onClose={() => setDetailTrx(null)}
        title={`Detail Transaksi ${detailTrx?.code ?? ""}`}
        subtitle="Rincian struk pembayaran pelanggan."
        maxWidthClass="max-w-md"
      >
        {detailTrx && (
          <div className="space-y-4">
            <ReceiptCard transaction={detailTrx} settings={settings} />
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setDetailTrx(null)}>
                Tutup
              </Button>
              <Button onClick={() => window.print()}>
                <PrinterIcon size={16} />
                <span>Cetak Struk</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
