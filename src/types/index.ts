export type FruitCategory = "Apel" | "Jeruk" | "Pisang" | "Mangga" | "Lainnya";

export type FruitUnit = "kg" | "sisir" | "buah" | "pack";

export type StockStatus = "Aman" | "Menipis" | "Habis";

export interface Fruit {
  id: string;
  name: string;
  category: FruitCategory;
  price: number;
  unit: FruitUnit;
  stock: number;
  minStock: number;
  image?: string;
  updatedAt: string;
}

export interface CartItem {
  fruitId: string;
  name: string;
  price: number;
  unit: FruitUnit;
  quantity: number;
}

export type PaymentMethod = "Tunai" | "QRIS";

export type TransactionStatus = "Selesai" | "Menunggu" | "Dibatalkan";

export interface TransactionItem {
  fruitId: string;
  name: string;
  unit: FruitUnit;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  code: string;
  createdAt?: string; // ISO timestamp from Supabase
  date: string; // e.g., "27 Okt 2026"
  fullDate: string; // e.g., "27 Oktober 2026"
  time: string; // e.g., "10.42"
  cashier: string;
  items: TransactionItem[];
  totalItems: number;
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  change: number;
  status: TransactionStatus;
}

export type UserRole = "Admin" | "Kasir";
export type UserStatus = "Aktif" | "Nonaktif";

export interface StaffUser {
  id: string;
  name: string;
  initials: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  lastLogin: string;
}

export interface StoreSettings {
  storeName: string;
  storeSubtitle: string;
  address: string;
  phone: string;
  receiptFooter: string;
  defaultMinStock: number;
  lowStockAlertEnabled: boolean;
  enableCash: boolean;
  enableQris: boolean;
  qrisMerchantName: string;
}

export interface SalesChartPoint {
  label: string;
  value: number;
  transactions: number;
  highlight?: boolean;
}

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description: string;
  variant: ToastVariant;
}

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "STOCK_UPDATE"
  | "TRANSACTION";

export type AuditEntityType =
  | "fruits"
  | "transactions"
  | "profiles"
  | "store_settings";

export interface AuditLog {
  id: string;
  actorId: string | null;
  actorName: string;
  actorRole: string;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  summary: string;
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  createdAt: string;
  formattedTime: string;
}
