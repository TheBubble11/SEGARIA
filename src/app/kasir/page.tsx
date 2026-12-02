"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

export default function KasirPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["kasir", "admin"]}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Halaman Kasir</h1>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                Selamat datang, {user?.name} — Transaksi penjualan buah
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Siap transaksi</span>
            </div>
          </div>

          {/* Placeholder content */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 p-8">
            <div className="text-center">
              <svg className="w-16 h-16 mx-auto text-zinc-300 dark:text-zinc-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2zm0 0h-6M16 11H5a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2zm-6 3a2 2 0 100-4 2 2 0 000 4z" />
              </svg>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-2">Halaman Kasir</h2>
              <p className="text-zinc-500 dark:text-zinc-400 mb-6 max-w-md mx-auto">
                Halaman ini akan diimplementasikan pada Stage 4 (referensi desain belum tersedia).
                Fitur yang direncanakan: pencarian buah, filter kategori, keranjang belanja, pembayaran tunai/QRIS, cetak struk.
              </p>
              <div className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 text-left max-w-md mx-auto">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">Fitur yang direncanakan:</p>
                <ul className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                  <li>• Pencarian & filter buah per kategori</li>
                  <li>• Keranjang belanja dengan harga per kg</li>
                  <li>• Pembayaran tunai (hitung kembalian) & QRIS</li>
                  <li>• Cetak struk transaksi</li>
                  <li>• Riwayat transaksi kasir</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}