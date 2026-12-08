"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Button,
  Modal,
  Pagination,
  SearchBar,
  StatusBadge,
} from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import type { AuditAction, AuditEntityType, AuditLog } from "@/types";

const PAGE_SIZE = 10;

const ENTITY_LABELS: Record<"all" | AuditEntityType, string> = {
  all: "Semua modul",
  fruits: "Buah & Stok",
  transactions: "Transaksi",
  profiles: "Pengguna",
  store_settings: "Pengaturan",
};

const ACTION_BADGE: Record<
  AuditAction,
  { label: string; tone: "green" | "amber" | "red" }
> = {
  CREATE: { label: "Tambah", tone: "green" },
  UPDATE: { label: "Ubah", tone: "amber" },
  STOCK_UPDATE: { label: "Stok", tone: "amber" },
  DELETE: { label: "Hapus", tone: "red" },
  TRANSACTION: { label: "Transaksi", tone: "green" },
};

export default function LogAktivitasPage() {
  const { globalSearch, showToast } = useStore();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState<"all" | AuditEntityType>(
    "all"
  );
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const fetchLogs = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setIsLoading(true);
      try {
        const qs =
          entityFilter === "all"
            ? ""
            : `?entity=${encodeURIComponent(entityFilter)}`;
        const res = await fetch(`/api/audit-logs${qs}`, { cache: "no-store" });
        const json = (await res.json()) as {
          logs?: AuditLog[];
          error?: string;
        };
        if (!res.ok) {
          showToast(
            "Gagal memuat log",
            json.error ?? "Tidak dapat mengambil data log aktivitas.",
            "error"
          );
          return;
        }
        setLogs(json.logs ?? []);
      } catch {
        showToast(
          "Gagal memuat log",
          "Terjadi kesalahan koneksi saat memuat log aktivitas.",
          "error"
        );
      } finally {
        setIsLoading(false);
      }
    },
    [entityFilter, showToast]
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (cancelled) return;
      await fetchLogs(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchLogs]);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filteredLogs = useMemo(() => {
    return logs.filter((item) => {
      if (!effectiveSearch) return true;
      return (
        item.actorName.toLowerCase().includes(effectiveSearch) ||
        item.actorRole.toLowerCase().includes(effectiveSearch) ||
        item.summary.toLowerCase().includes(effectiveSearch) ||
        ENTITY_LABELS[item.entityType].toLowerCase().includes(effectiveSearch)
      );
    });
  }, [logs, effectiveSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <AppShell title="Log Aktivitas">
      <div className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-7">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Cari pelaku atau keterangan perubahan..."
            className="flex-1"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value as "all" | AuditEntityType);
                setPage(1);
              }}
              className="h-10 rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm font-medium text-[#1D2D24] focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 cursor-pointer"
            >
              {(Object.keys(ENTITY_LABELS) as ("all" | AuditEntityType)[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {ENTITY_LABELS[key]}
                  </option>
                )
              )}
            </select>

            <Button
              variant="secondary"
              disabled={isLoading}
              onClick={() => void fetchLogs()}
            >
              {isLoading ? (
                <>
                  <Spinner size="xs" />
                  <span>Memuat...</span>
                </>
              ) : (
                "Muat Ulang"
              )}
            </Button>
          </div>
        </div>

        {/* Section Title */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <h2 className="text-sm font-bold text-[#14221A]">
            Riwayat Perubahan Sistem
          </h2>
          <span className="text-xs text-[#6E7E75] tabular-nums">
            {filteredLogs.length} catatan aktivitas
          </span>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-[#E5EBE7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-[#F4F7F5] text-xs font-semibold text-[#64756B]">
                <tr>
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">Pelaku</th>
                  <th className="px-5 py-3.5">Modul</th>
                  <th className="px-5 py-3.5">Aksi</th>
                  <th className="px-5 py-3.5">Keterangan</th>
                  <th className="px-5 py-3.5">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <p className="text-sm font-semibold text-[#14221A]">
                        {isLoading
                          ? "Memuat catatan aktivitas..."
                          : "Belum ada catatan aktivitas"}
                      </p>
                      <p className="mt-1 text-xs text-[#6B7C72]">
                        Setiap perubahan data buah, stok, transaksi, pengguna,
                        dan pengaturan toko akan tercatat otomatis di sini.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => {
                    const badge = ACTION_BADGE[log.action] ?? {
                      label: log.action,
                      tone: "amber" as const,
                    };
                    return (
                      <tr
                        key={log.id}
                        className="transition-colors hover:bg-[#FAFDFB]"
                      >
                        <td className="px-5 py-4 text-xs text-[#5A6B61] tabular-nums">
                          {log.formattedTime}
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-[#14221A]">
                            {log.actorName}
                          </div>
                          <div className="text-[11px] text-[#6E7E75]">
                            {log.actorRole === "Admin"
                              ? "Admin/Pemilik"
                              : log.actorRole}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs font-medium text-[#2A3B31]">
                          {ENTITY_LABELS[log.entityType] ?? log.entityType}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge label={badge.label} tone={badge.tone} />
                        </td>
                        <td className="px-5 py-4 text-xs text-[#233329]">
                          {log.summary}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="text-xs font-semibold text-[#14613B] hover:underline cursor-pointer"
                          >
                            Lihat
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
            totalItems={filteredLogs.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Detail Audit Modal */}
      <Modal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title="Detail Perubahan"
        subtitle={
          selectedLog
            ? `${selectedLog.actorName} (${
                selectedLog.actorRole === "Admin"
                  ? "Admin/Pemilik"
                  : selectedLog.actorRole
              }) • ${selectedLog.formattedTime}`
            : ""
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedLog && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F4F8F5] px-4 py-3 text-xs font-medium text-[#14221A]">
              {selectedLog.summary}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5EBE7] bg-[#FAFDFB] p-3.5">
                <div className="mb-2 text-[11px] font-semibold text-[#64756B] uppercase">
                  Data Sebelum
                </div>
                <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-words text-[11px] text-[#2A3B31]">
                  {selectedLog.oldData
                    ? JSON.stringify(selectedLog.oldData, null, 2)
                    : "- (Data baru)"}
                </pre>
              </div>
              <div className="rounded-xl border border-[#E5EBE7] bg-[#FAFDFB] p-3.5">
                <div className="mb-2 text-[11px] font-semibold text-[#14613B] uppercase">
                  Data Sesudah
                </div>
                <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-words text-[11px] text-[#2A3B31]">
                  {selectedLog.newData
                    ? JSON.stringify(selectedLog.newData, null, 2)
                    : "- (Data dihapus)"}
                </pre>
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setSelectedLog(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
