import type { ComponentType, SVGProps } from 'react';
import {
  BasketIcon,
  DashboardIcon,
  FruitIcon,
  HistoryIcon,
  LogoutIcon,
  ReportIcon,
  SettingsIcon,
  StockIcon,
  UsersIcon,
} from '@/components/icons';

export type FruitCategory =
  | 'Semua'
  | 'Apel'
  | 'Jeruk'
  | 'Pisang'
  | 'Mangga'
  | 'Lainnya';

export type PaymentMethod = 'Tunai' | 'QRIS';

export type NavMenuKey =
  | 'dashboard'
  | 'data-buah'
  | 'stok'
  | 'transaksi'
  | 'riwayat'
  | 'laporan'
  | 'pengguna'
  | 'pengaturan'
  | 'logout';

export interface PosNavItem {
  key: NavMenuKey;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export interface FruitProduct {
  id: string;
  name: string;
  category: Exclude<FruitCategory, 'Semua'>;
  pricePerKg: number;
  stock: number;
  stockUnit: 'kg' | 'sisir';
  image: string;
  featured: boolean;
}

export interface CartItem {
  fruitId: string;
  name: string;
  pricePerKg: number;
  quantityKg: number;
}

export interface CompletedTransaction {
  transactionNumber: string;
  dateLabel: string;
  cashierLabel: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  customerCash: number;
  change: number;
}

export const STORE_BRAND = {
  code: 'PTB',
  tagline: 'Penjualan Toko Buah',
  version: 'PTB POS • Versi 1.0',
} as const;

export const MAIN_NAV_ITEMS: PosNavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { key: 'data-buah', label: 'Data Buah', icon: FruitIcon },
  { key: 'stok', label: 'Stok', icon: StockIcon },
  { key: 'transaksi', label: 'Transaksi', icon: BasketIcon },
  { key: 'riwayat', label: 'Riwayat', icon: HistoryIcon },
  { key: 'laporan', label: 'Laporan', icon: ReportIcon },
  { key: 'pengguna', label: 'Pengguna', icon: UsersIcon },
];

export const BOTTOM_NAV_ITEMS: PosNavItem[] = [
  { key: 'pengaturan', label: 'Pengaturan', icon: SettingsIcon },
  { key: 'logout', label: 'Logout', icon: LogoutIcon },
];

export const POS_HEADER = {
  title: 'Transaksi Penjualan',
  dateLabel: 'Selasa, 27 Okt 2026',
  cashierLabel: 'Sari • Kasir',
  searchPlaceholder: 'Cari nama buah...',
} as const;

export const CATEGORY_OPTIONS: FruitCategory[] = [
  'Semua',
  'Apel',
  'Jeruk',
  'Pisang',
  'Mangga',
  'Lainnya',
];

/**
 * Initial 12 fruit products; the first 6 featured items use exact cropped images
 * extracted directly from the reference design without alteration.
 */
export const INITIAL_FRUITS: FruitProduct[] = [
  {
    id: 'apel',
    name: 'Apel',
    category: 'Apel',
    pricePerKg: 30000,
    stock: 20,
    stockUnit: 'kg',
    image: '/images/pos/apel.png',
    featured: true,
  },
  {
    id: 'jeruk',
    name: 'Jeruk',
    category: 'Jeruk',
    pricePerKg: 25000,
    stock: 15,
    stockUnit: 'kg',
    image: '/images/pos/jeruk.png',
    featured: true,
  },
  {
    id: 'pisang',
    name: 'Pisang',
    category: 'Pisang',
    pricePerKg: 20000,
    stock: 10,
    stockUnit: 'sisir',
    image: '/images/pos/pisang.png',
    featured: true,
  },
  {
    id: 'mangga',
    name: 'Mangga',
    category: 'Mangga',
    pricePerKg: 35000,
    stock: 3,
    stockUnit: 'kg',
    image: '/images/pos/mangga.png',
    featured: true,
  },
  {
    id: 'anggur',
    name: 'Anggur',
    category: 'Lainnya',
    pricePerKg: 60000,
    stock: 2,
    stockUnit: 'kg',
    image: '/images/pos/anggur.png',
    featured: true,
  },
  {
    id: 'semangka',
    name: 'Semangka',
    category: 'Lainnya',
    pricePerKg: 15000,
    stock: 0,
    stockUnit: 'kg',
    image: '/images/pos/semangka.png',
    featured: true,
  },
  {
    id: 'apel-fuji',
    name: 'Apel Fuji',
    category: 'Apel',
    pricePerKg: 45000,
    stock: 12,
    stockUnit: 'kg',
    image: '/images/fruits/apel-fuji.jpg',
    featured: false,
  },
  {
    id: 'alpukat',
    name: 'Alpukat',
    category: 'Lainnya',
    pricePerKg: 40000,
    stock: 8,
    stockUnit: 'kg',
    image: '/images/fruits/alpukat.jpg',
    featured: false,
  },
  {
    id: 'jeruk-mandarin',
    name: 'Jeruk Mandarin',
    category: 'Jeruk',
    pricePerKg: 32000,
    stock: 14,
    stockUnit: 'kg',
    image: '/images/fruits/jeruk-mandarin.svg',
    featured: false,
  },
  {
    id: 'melon',
    name: 'Melon',
    category: 'Lainnya',
    pricePerKg: 22000,
    stock: 6,
    stockUnit: 'kg',
    image: '/images/fruits/melon.svg',
    featured: false,
  },
  {
    id: 'pepaya',
    name: 'Pepaya',
    category: 'Lainnya',
    pricePerKg: 14000,
    stock: 9,
    stockUnit: 'kg',
    image: '/images/fruits/pepaya.svg',
    featured: false,
  },
  {
    id: 'pir',
    name: 'Pir',
    category: 'Lainnya',
    pricePerKg: 38000,
    stock: 7,
    stockUnit: 'kg',
    image: '/images/fruits/pir.svg',
    featured: false,
  },
];

export const INITIAL_CART_ITEMS: CartItem[] = [
  {
    fruitId: 'apel',
    name: 'Apel',
    pricePerKg: 30000,
    quantityKg: 0.5,
  },
  {
    fruitId: 'pisang',
    name: 'Pisang',
    pricePerKg: 20000,
    quantityKg: 0.8,
  },
];

export const INITIAL_CUSTOMER_CASH = 50000;
export const INITIAL_TRANSACTION_SEQUENCE = 1;

/** Formats IDR without a space after "Rp" (e.g. "Rp31.000"). */
export function formatIdr(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString('id-ID')}`;
}

/** Formats kilogram value with Indonesian decimal comma (e.g. 0.5 -> "0,5"). */
export function formatWeight(weightKg: number): string {
  const rounded = roundTenths(weightKg);
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace('.', ',');
}

/** Rounds weight to 1 decimal place to prevent IEEE-754 drift. */
export function roundTenths(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatTransactionNumber(sequence: number): string {
  return `PTB-${String(sequence).padStart(5, '0')}`;
}
