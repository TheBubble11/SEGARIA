import type {
  Fruit,
  SalesChartPoint,
  StaffUser,
  StoreSettings,
  Transaction,
} from "@/types";

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: "SEGARIA",
  storeSubtitle: "Penjualan Toko Buah",
  address: "",
  phone: "",
  receiptFooter: "",
  defaultMinStock: 5,
  lowStockAlertEnabled: true,
  enableCash: true,
  enableQris: true,
  qrisMerchantName: "",
};

export const INITIAL_FRUITS: Fruit[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_USERS: StaffUser[] = [];

export const SALES_CHART_DATA: Record<
  "Harian" | "Mingguan" | "Bulanan",
  { rangeLabel: string; points: SalesChartPoint[]; maxVal: number }
> = {
  Harian: {
    rangeLabel: "Hari ini",
    maxVal: 500000,
    points: [
      { label: "08.00", value: 0, transactions: 0 },
      { label: "09.00", value: 0, transactions: 0 },
      { label: "10.00", value: 0, transactions: 0 },
      { label: "11.00", value: 0, transactions: 0 },
      { label: "12.00", value: 0, transactions: 0 },
      { label: "13.00", value: 0, transactions: 0 },
      { label: "14.00", value: 0, transactions: 0 },
    ],
  },
  Mingguan: {
    rangeLabel: "7 hari terakhir",
    maxVal: 2000000,
    points: [
      { label: "Sen", value: 0, transactions: 0 },
      { label: "Sel", value: 0, transactions: 0 },
      { label: "Rab", value: 0, transactions: 0 },
      { label: "Kam", value: 0, transactions: 0 },
      { label: "Jum", value: 0, transactions: 0 },
      { label: "Sab", value: 0, transactions: 0 },
      { label: "Min", value: 0, transactions: 0 },
    ],
  },
  Bulanan: {
    rangeLabel: "Bulan ini",
    maxVal: 10000000,
    points: [
      { label: "Minggu 1", value: 0, transactions: 0 },
      { label: "Minggu 2", value: 0, transactions: 0 },
      { label: "Minggu 3", value: 0, transactions: 0 },
      { label: "Minggu 4", value: 0, transactions: 0 },
    ],
  },
};
