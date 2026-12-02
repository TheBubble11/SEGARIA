"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type {
  Fruit,
  PaymentMethod,
  StaffUser,
  StoreSettings,
  ToastItem,
  ToastVariant,
  Transaction,
  TransactionItem,
} from "@/types";
import {
  INITIAL_FRUITS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from "@/lib/mock-data";
import { formatShortTimeNow, getInitials, roundQuantity } from "@/lib/format";

const DEFAULT_SESSION_USER: StaffUser = {
  id: "session-guest",
  name: "Admin",
  initials: "AD",
  username: "",
  role: "Admin",
  status: "Aktif",
  lastLogin: "-",
};

interface StoreContextValue {
  fruits: Fruit[];
  transactions: Transaction[];
  users: StaffUser[];
  settings: StoreSettings;
  activeUser: StaffUser;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  setActiveUserById: (id: string) => void;
  setSessionDisplayName: (username: string) => void;
  addFruit: (payload: Omit<Fruit, "id" | "updatedAt">) => void;
  updateFruit: (id: string, payload: Omit<Fruit, "id" | "updatedAt">) => void;
  deleteFruit: (id: string) => void;
  updateFruitStock: (
    id: string,
    mode: "add" | "subtract" | "set",
    amount: number
  ) => void;
  createTransaction: (payload: {
    items: TransactionItem[];
    paymentMethod: PaymentMethod;
    amountPaid: number;
  }) => Transaction;
  addUser: (
    payload: Omit<StaffUser, "id" | "initials" | "lastLogin">
  ) => void;
  updateUser: (
    id: string,
    payload: Omit<StaffUser, "id" | "initials" | "lastLogin">
  ) => void;
  deleteUser: (id: string) => void;
  updateSettings: (next: StoreSettings) => void;
  toasts: ToastItem[];
  showToast: (title: string, description: string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function formatTodayLabels() {
  const now = new Date();
  const shortDate = now.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const fullDate = now.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return { shortDate, fullDate };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [fruits, setFruits] = useState<Fruit[]>(INITIAL_FRUITS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [users, setUsers] = useState<StaffUser[]>(INITIAL_USERS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [activeUserId, setActiveUserId] = useState<string>("");
  const [sessionUser, setSessionUser] =
    useState<StaffUser>(DEFAULT_SESSION_USER);
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const activeUser =
    users.find((u) => u.id === activeUserId) ?? sessionUser;

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description: string, variant: ToastVariant = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const setSessionDisplayName = useCallback((username: string) => {
    const clean = username.trim();
    if (!clean) {
      setSessionUser(DEFAULT_SESSION_USER);
      return;
    }
    setSessionUser({
      ...DEFAULT_SESSION_USER,
      name: clean,
      username: clean,
      initials: getInitials(clean),
    });
  }, []);

  // Placeholder CRUD: siap disambungkan ke REST API / Backend di tahap berikutnya
  const addFruit = useCallback(
    (payload: Omit<Fruit, "id" | "updatedAt">) => {
      const { shortDate } = formatTodayLabels();
      const newFruit: Fruit = {
        ...payload,
        stock: roundQuantity(Math.max(0, payload.stock)),
        minStock: roundQuantity(Math.max(0, payload.minStock)),
        id: `fruit-${Date.now()}`,
        updatedAt: `${shortDate}, ${formatShortTimeNow()}`,
      };
      setFruits((prev) => [newFruit, ...prev]);
      showToast(
        "Data berhasil disimpan",
        `${payload.name} berhasil ditambahkan ke katalog.`
      );
    },
    [showToast]
  );

  const updateFruit = useCallback(
    (id: string, payload: Omit<Fruit, "id" | "updatedAt">) => {
      const { shortDate } = formatTodayLabels();
      setFruits((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...payload,
                stock: roundQuantity(Math.max(0, payload.stock)),
                minStock: roundQuantity(Math.max(0, payload.minStock)),
                updatedAt: `${shortDate}, ${formatShortTimeNow()}`,
              }
            : item
        )
      );
      showToast("Data berhasil disimpan", "Perubahan Anda telah diperbarui.");
    },
    [showToast]
  );

  const deleteFruit = useCallback(
    (id: string) => {
      setFruits((prev) => prev.filter((item) => item.id !== id));
      showToast("Data berhasil dihapus", "Data buah telah dihapus dari daftar.");
    },
    [showToast]
  );

  const updateFruitStock = useCallback(
    (id: string, mode: "add" | "subtract" | "set", amount: number) => {
      const { shortDate } = formatTodayLabels();
      const normalizedAmount = roundQuantity(Math.max(0, amount));
      setFruits((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          let nextStock = item.stock;
          if (mode === "add") nextStock = item.stock + normalizedAmount;
          if (mode === "subtract")
            nextStock = Math.max(0, item.stock - normalizedAmount);
          if (mode === "set") nextStock = normalizedAmount;
          return {
            ...item,
            stock: roundQuantity(Math.max(0, nextStock)),
            updatedAt: `${shortDate}, ${formatShortTimeNow()}`,
          };
        })
      );
      showToast("Stok diperbarui", "Jumlah stok terbaru berhasil disimpan.");
    },
    [showToast]
  );

  const createTransaction = useCallback(
    ({
      items,
      paymentMethod,
      amountPaid,
    }: {
      items: TransactionItem[];
      paymentMethod: PaymentMethod;
      amountPaid: number;
    }): Transaction => {
      const { shortDate, fullDate } = formatTodayLabels();
      const normalizedItems = items.map((it) => ({
        ...it,
        quantity: roundQuantity(it.quantity),
      }));
      const subtotal = normalizedItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );
      const total = subtotal;
      const paid = paymentMethod === "QRIS" ? total : amountPaid;
      const change = paymentMethod === "QRIS" ? 0 : Math.max(0, paid - total);
      const nextNum = transactions.length + 1;
      const code = `SGR-${String(nextNum).padStart(5, "0")}`;

      const newTrx: Transaction = {
        id: `trx-${Date.now()}`,
        code,
        date: shortDate,
        fullDate,
        time: formatShortTimeNow(),
        cashier: activeUser.name.split(" ")[0],
        items: normalizedItems,
        totalItems: normalizedItems.length,
        subtotal,
        total,
        paymentMethod,
        amountPaid: paid,
        change,
        status: "Selesai",
      };

      setTransactions((prev) => [newTrx, ...prev]);

      setFruits((prev) =>
        prev.map((fruit) => {
          const sold = normalizedItems.find((it) => it.fruitId === fruit.id);
          if (!sold) return fruit;
          return {
            ...fruit,
            stock: Math.max(0, roundQuantity(fruit.stock - sold.quantity)),
            updatedAt: `${shortDate}, ${formatShortTimeNow()}`,
          };
        })
      );

      return newTrx;
    },
    [activeUser.name, transactions.length]
  );

  const addUser = useCallback(
    (payload: Omit<StaffUser, "id" | "initials" | "lastLogin">) => {
      const created: StaffUser = {
        ...payload,
        id: `user-${Date.now()}`,
        initials: getInitials(payload.name),
        lastLogin: "Belum pernah login",
      };
      setUsers((prev) => [...prev, created]);
      showToast("Pengguna ditambahkan", "Akun baru sudah siap digunakan.");
    },
    [showToast]
  );

  const updateUser = useCallback(
    (id: string, payload: Omit<StaffUser, "id" | "initials" | "lastLogin">) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id
            ? { ...u, ...payload, initials: getInitials(payload.name) }
            : u
        )
      );
      showToast("Data berhasil disimpan", "Informasi pengguna telah diperbarui.");
    },
    [showToast]
  );

  const deleteUser = useCallback(
    (id: string) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast("Pengguna dihapus", "Akun pengguna telah dihapus dari tim toko.");
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (next: StoreSettings) => {
      setSettings(next);
      showToast(
        "Data berhasil disimpan",
        "Pengaturan toko SEGARIA telah diperbarui."
      );
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        fruits,
        transactions,
        users,
        settings,
        activeUser,
        globalSearch,
        setGlobalSearch,
        setActiveUserById: setActiveUserId,
        setSessionDisplayName,
        addFruit,
        updateFruit,
        deleteFruit,
        updateFruitStock,
        createTransaction,
        addUser,
        updateUser,
        deleteUser,
        updateSettings,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
