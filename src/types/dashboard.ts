/**
 * Kontrak Tipe Data untuk Integrasi Dashboard Admin SEGARIA
 *
 * CATATAN: Interface ini merupakan rancangan awal (draft) dan belum final.
 * Harus disepakati dengan anggota tim terkait sebelum digunakan sebagai kontrak resmi.
 *
 * Sumber Data:
 * - Aril: Data buah dan stok (FruitSummaryItem)
 * - Dika: Transaksi penjualan (TransactionSummaryItem)
 * - Wawan: Riwayat transaksi (TransactionSummaryItem - sama dengan Dika)
 * - Rifky: Laporan penjualan & manajemen pengguna (SalesReportSummary)
 */

// 1. Data dari Aril (Pengelolaan Buah & Stok)
export interface FruitSummaryItem {
  id: string;
  name: string;
  category: string;
  stockKg: number;
  minStockAlert: number;
  pricePerKg: number;
}

// 2. Data dari Dika & Wawan (Transaksi & Riwayat)
export interface TransactionSummaryItem {
  id: string;
  invoiceNumber: string;
  cashierName: string;
  totalAmount: number;
  paymentMethod: 'tunai' | 'qris';
  createdAt: string; // ISO Date string
}

// 3. Data dari Rifky (Laporan Penjualan & User)
export interface SalesReportSummary {
  period: 'daily' | 'weekly' | 'monthly';
  totalRevenue: number;
  totalTransactionsCount: number;
  salesDataPoints: { label: string; value: number }[];
}

// 4. Agregat Props untuk Dashboard Admin
export interface AdminDashboardData {
  metrics: {
    totalRevenue: number;
    totalTransactions: number;
    totalFruitTypes: number;
    totalStockKg: number;
  };
  salesChart: SalesReportSummary;
  lowStockFruits: FruitSummaryItem[];
  recentTransactions: TransactionSummaryItem[];
}

// 5. Mock data untuk pengembangan awal (akan diganti data nyata dari modul tim lain)
export const MOCK_DASHBOARD_DATA: AdminDashboardData = {
  metrics: {
    totalRevenue: 15750000,
    totalTransactions: 142,
    totalFruitTypes: 18,
    totalStockKg: 1250,
  },
  salesChart: {
    period: 'weekly',
    totalRevenue: 15750000,
    totalTransactionsCount: 142,
    salesDataPoints: [
      { label: 'Sen', value: 2100000 },
      { label: 'Sel', value: 1850000 },
      { label: 'Rab', value: 2400000 },
      { label: 'Kam', value: 1950000 },
      { label: 'Jum', value: 2600000 },
      { label: 'Sab', value: 3200000 },
      { label: 'Min', value: 1650000 },
    ],
  },
  lowStockFruits: [
    { id: 'fr-005', name: 'Apel Fuji', category: 'Buah Impor', stockKg: 3, minStockAlert: 10, pricePerKg: 45000 },
    { id: 'fr-012', name: 'Anggur Merah', category: 'Buah Impor', stockKg: 5, minStockAlert: 15, pricePerKg: 55000 },
    { id: 'fr-018', name: 'Kiwi', category: 'Buah Impor', stockKg: 2, minStockAlert: 8, pricePerKg: 60000 },
  ],
  recentTransactions: [
    {
      id: 'txn-001',
      invoiceNumber: 'INV-20250115-001',
      cashierName: 'Kasir Utama',
      totalAmount: 85000,
      paymentMethod: 'tunai',
      createdAt: '2025-01-15T14:30:00.000Z',
    },
    {
      id: 'txn-002',
      invoiceNumber: 'INV-20250115-002',
      cashierName: 'Kasir Utama',
      totalAmount: 125000,
      paymentMethod: 'qris',
      createdAt: '2025-01-15T14:45:00.000Z',
    },
    {
      id: 'txn-003',
      invoiceNumber: 'INV-20250115-003',
      cashierName: 'Kasir Utama',
      totalAmount: 65000,
      paymentMethod: 'tunai',
      createdAt: '2025-01-15T15:10:00.000Z',
    },
  ],
};