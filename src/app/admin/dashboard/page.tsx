"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { MOCK_DASHBOARD_DATA } from "@/types/dashboard";
import { formatRupiah, formatDateIndonesia } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  const metrics = MOCK_DASHBOARD_DATA.metrics;
  const salesChart = MOCK_DASHBOARD_DATA.salesChart;
  const lowStockFruits = MOCK_DASHBOARD_DATA.lowStockFruits;
  const recentTransactions = MOCK_DASHBOARD_DATA.recentTransactions;

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Dashboard Admin</h1>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                Selamat datang, {user?.name} — Ringkasan performa toko
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Minggu ini</span>
            </div>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Total Penjualan"
              value={formatRupiah(metrics.totalRevenue)}
              icon={<RevenueIcon />}
              trend="+12.5%"
              trendLabel="vs minggu lalu"
              trendPositive={true}
            />
            <MetricCard
              label="Total Transaksi"
              value={metrics.totalTransactions.toLocaleString("id-ID")}
              icon={<TransactionIcon />}
              trend="+8"
              trendLabel="vs minggu lalu"
              trendPositive={true}
            />
            <MetricCard
              label="Jenis Buah"
              value={metrics.totalFruitTypes.toLocaleString("id-ID")}
              icon={<FruitIcon />}
              trend="0"
              trendLabel="tidak berubah"
              trendPositive={null}
            />
            <MetricCard
              label="Total Stok (kg)"
              value={metrics.totalStockKg.toLocaleString("id-ID")}
              icon={<StockIcon />}
              trend="-45 kg"
              trendLabel="terjual minggu ini"
              trendPositive={false}
            />
          </div>

          {/* Charts and Tables Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales Chart */}
            <Card title="Grafik Penjualan Mingguan" subtitle={`Total: ${formatRupiah(salesChart.totalRevenue)} • ${salesChart.totalTransactionsCount} transaksi`}>
              <SalesChart data={salesChart.salesDataPoints} />
            </Card>

            {/* Low Stock Alert */}
            <Card title="Stok Menipis" subtitle={`${lowStockFruits.length} jenis buah di bawah batas minimum`}>
              <LowStockTable fruits={lowStockFruits} />
            </Card>
          </div>

          {/* Recent Transactions */}
          <Card title="Transaksi Terbaru" subtitle={`${recentTransactions.length} transaksi terakhir`}>
            <RecentTransactionsTable transactions={recentTransactions} />
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

// Metric Card Component
interface MetricCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendLabel: string;
  trendPositive: boolean | null;
}

function MetricCard({ label, value, icon, trend, trendLabel, trendPositive }: MetricCardProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">{label}</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1">
        {trendPositive === true && (
          <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{trend}</span>
        )}
        {trendPositive === false && (
          <span className="text-sm font-medium text-red-600 dark:text-red-400">{trend}</span>
        )}
        {trendPositive === null && (
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{trend}</span>
        )}
        <span className="text-sm text-zinc-500 dark:text-zinc-400">{trendLabel}</span>
      </div>
    </div>
  );
}

// Card Component
interface CardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

function Card({ title, subtitle, children }: CardProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 p-5">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
        {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// Sales Chart Component
interface SalesChartProps {
  data: { label: string; value: number }[];
}

function SalesChart({ data }: SalesChartProps) {
  // Guard against division by zero when all values are 0
  const maxValue = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="h-64 flex items-end justify-between gap-3 px-2">
      {data.map((point) => {
        const heightPercent = (point.value / maxValue) * 100;
        return (
          <div key={point.label} className="flex-1 flex flex-col items-center gap-2 min-w-0">
            <div
              className="w-full bg-emerald-500 rounded-t transition-all duration-500 hover:bg-emerald-400"
              style={{ height: `${heightPercent}%`, minHeight: "4px" }}
              role="img"
              aria-label={`${point.label}: ${point.value.toLocaleString("id-ID")}`}
            />
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{point.label}</span>
            <span className="text-xs text-zinc-900 dark:text-zinc-50 font-semibold">
              {point.value >= 1000000 ? (point.value / 1000000).toFixed(1) + "M" : (point.value / 1000).toFixed(0) + "k"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Low Stock Table Component
interface LowStockTableProps {
  fruits: Array<{
    id: string;
    name: string;
    category: string;
    stockKg: number;
    minStockAlert: number;
    pricePerKg: number;
  }>;
}

function LowStockTable({ fruits }: LowStockTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
            <th className="pb-3 font-medium">Buah</th>
            <th className="pb-3 font-medium hidden md:table-cell">Kategori</th>
            <th className="pb-3 font-medium text-right">Stok</th>
            <th className="pb-3 font-medium text-right">Minimum</th>
            <th className="pb-3 font-medium text-right">Harga/kg</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {fruits.map((fruit) => (
            <tr key={fruit.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
              <td className="py-3 font-medium text-zinc-900 dark:text-zinc-50">{fruit.name}</td>
              <td className="py-3 text-zinc-500 dark:text-zinc-400 hidden md:table-cell">{fruit.category}</td>
              <td className="py-3 text-right font-semibold text-red-600 dark:text-red-400">{fruit.stockKg} kg</td>
              <td className="py-3 text-right text-zinc-500 dark:text-zinc-400">{fruit.minStockAlert} kg</td>
              <td className="py-3 text-right text-zinc-700 dark:text-zinc-300">{fruit.pricePerKg.toLocaleString("id-ID")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Recent Transactions Table Component
interface RecentTransactionsTableProps {
  transactions: Array<{
    id: string;
    invoiceNumber: string;
    cashierName: string;
    totalAmount: number;
    paymentMethod: "tunai" | "qris";
    createdAt: string;
  }>;
}

function RecentTransactionsTable({ transactions }: RecentTransactionsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
            <th className="pb-3 font-medium">Invoice</th>
            <th className="pb-3 font-medium">Kasir</th>
            <th className="pb-3 font-medium hidden md:table-cell">Waktu</th>
            <th className="pb-3 font-medium text-right">Total</th>
            <th className="pb-3 font-medium text-center">Metode</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {transactions.map((txn) => (
            <tr key={txn.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
              <td className="py-3 font-mono text-zinc-900 dark:text-zinc-50">{txn.invoiceNumber}</td>
              <td className="py-3 text-zinc-700 dark:text-zinc-300">{txn.cashierName}</td>
              <td className="py-3 text-zinc-500 dark:text-zinc-400 hidden md:table-cell">
                {formatDateIndonesia(txn.createdAt)}
              </td>
              <td className="py-3 text-right font-semibold text-zinc-900 dark:text-zinc-50">
                {formatRupiah(txn.totalAmount)}
              </td>
              <td className="py-3 text-center">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    txn.paymentMethod === "tunai"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                      : "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"
                  }`}
                >
                  {txn.paymentMethod === "tunai" ? "Tunai" : "QRIS"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Icon Components
function RevenueIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function TransactionIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function FruitIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

function StockIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}