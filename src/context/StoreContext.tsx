"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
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
import { INITIAL_SETTINGS } from "@/lib/mock-data";
import { getInitials } from "@/lib/format";

const DEFAULT_SESSION_USER: StaffUser = {
  id: "session-guest",
  name: "Staf",
  initials: "ST",
  username: "",
  role: "Kasir",
  status: "Aktif",
  lastLogin: "-",
};

interface StoreContextValue {
  fruits: Fruit[];
  transactions: Transaction[];
  users: StaffUser[];
  settings: StoreSettings;
  activeUser: StaffUser;
  isLoadingData: boolean;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  setActiveUserById: (id: string) => void;
  setSessionDisplayName: (username: string) => void;
  refreshAll: () => Promise<void>;
  clearSession: () => void;
  addFruit: (payload: Omit<Fruit, "id" | "updatedAt">) => Promise<void>;
  updateFruit: (
    id: string,
    payload: Omit<Fruit, "id" | "updatedAt">
  ) => Promise<void>;
  deleteFruit: (id: string) => Promise<void>;
  updateFruitStock: (
    id: string,
    mode: "add" | "subtract" | "set",
    amount: number
  ) => Promise<void>;
  createTransaction: (payload: {
    items: TransactionItem[];
    paymentMethod: PaymentMethod;
    amountPaid: number;
  }) => Promise<Transaction | null>;
  addUser: (
    payload: Omit<StaffUser, "id" | "initials" | "lastLogin">
  ) => void;
  updateUser: (
    id: string,
    payload: Omit<StaffUser, "id" | "initials" | "lastLogin">
  ) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  updateSettings: (next: StoreSettings) => Promise<void>;
  toasts: ToastItem[];
  showToast: (title: string, description: string, variant?: ToastVariant) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [activeUserId, setActiveUserId] = useState<string>("");
  const [sessionUser, setSessionUser] =
    useState<StaffUser>(DEFAULT_SESSION_USER);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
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

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { settings?: StoreSettings };
      if (json.settings) {
        setSettings(json.settings);
      }
    } catch {
      // Keep default settings if offline
    }
  }, []);

  const loadStoreData = useCallback(async () => {
    try {
      const [fruitsRes, trxRes, usersRes] = await Promise.all([
        fetch("/api/fruits", { cache: "no-store" }),
        fetch("/api/transactions", { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
      ]);

      if (fruitsRes.ok) {
        const j = (await fruitsRes.json()) as { fruits?: Fruit[] };
        if (j.fruits) setFruits(j.fruits);
      }
      if (trxRes.ok) {
        const j = (await trxRes.json()) as { transactions?: Transaction[] };
        if (j.transactions) setTransactions(j.transactions);
      }
      if (usersRes.ok) {
        const j = (await usersRes.json()) as { users?: StaffUser[] };
        if (j.users) setUsers(j.users);
      }
    } catch {
      // Ignore network error during background refresh
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setIsLoadingData(true);
    try {
      await loadSettings();
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meJson = meRes.ok
        ? ((await meRes.json()) as { user: StaffUser | null })
        : { user: null };

      if (!meJson.user) {
        setActiveUserId("");
        setSessionUser(DEFAULT_SESSION_USER);
        setFruits([]);
        setTransactions([]);
        setUsers([]);
        return;
      }

      setSessionUser(meJson.user);
      await loadStoreData();
    } finally {
      setIsLoadingData(false);
    }
  }, [loadSettings, loadStoreData]);

  const clearSession = useCallback(() => {
    setActiveUserId("");
    setSessionUser(DEFAULT_SESSION_USER);
    setFruits([]);
    setTransactions([]);
    setUsers([]);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!active) return;
      await refreshAll();
    })();
    return () => {
      active = false;
    };
  }, [refreshAll]);

  const setSessionDisplayName = useCallback((username: string) => {
    const clean = username.trim();
    if (!clean) {
      setSessionUser(DEFAULT_SESSION_USER);
      return;
    }
    setSessionUser((prev) => ({
      ...prev,
      name: clean,
      username: clean,
      initials: getInitials(clean),
    }));
  }, []);

  const addFruit = useCallback(
    async (payload: Omit<Fruit, "id" | "updatedAt">) => {
      const res = await fetch("/api/fruits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { fruit?: Fruit; error?: string };

      if (!res.ok || !json.fruit) {
        showToast(
          "Gagal menambah buah",
          json.error ?? "Terjadi kesalahan saat menyimpan data buah.",
          "error"
        );
        return;
      }

      setFruits((prev) => [json.fruit!, ...prev]);
      showToast(
        "Data berhasil disimpan",
        `${payload.name} berhasil ditambahkan ke katalog.`
      );
    },
    [showToast]
  );

  const updateFruit = useCallback(
    async (id: string, payload: Omit<Fruit, "id" | "updatedAt">) => {
      const res = await fetch(`/api/fruits/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { fruit?: Fruit; error?: string };

      if (!res.ok || !json.fruit) {
        showToast(
          "Gagal memperbarui buah",
          json.error ?? "Terjadi kesalahan saat memperbarui data buah.",
          "error"
        );
        return;
      }

      setFruits((prev) =>
        prev.map((item) => (item.id === id ? json.fruit! : item))
      );
      showToast("Data berhasil disimpan", "Perubahan Anda telah diperbarui.");
    },
    [showToast]
  );

  const deleteFruit = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/fruits/${id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        showToast(
          "Gagal menghapus buah",
          json.error ?? "Terjadi kesalahan saat menghapus buah.",
          "error"
        );
        return;
      }

      setFruits((prev) => prev.filter((item) => item.id !== id));
      showToast("Data berhasil dihapus", "Data buah telah dihapus dari daftar.");
    },
    [showToast]
  );

  const updateFruitStock = useCallback(
    async (id: string, mode: "add" | "subtract" | "set", amount: number) => {
      const res = await fetch(`/api/fruits/${id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, amount }),
      });
      const json = (await res.json()) as { fruit?: Fruit; error?: string };

      if (!res.ok || !json.fruit) {
        showToast(
          "Gagal memperbarui stok",
          json.error ?? "Terjadi kesalahan saat menyimpan stok.",
          "error"
        );
        return;
      }

      setFruits((prev) =>
        prev.map((item) => (item.id === id ? json.fruit! : item))
      );
      showToast("Stok diperbarui", "Jumlah stok terbaru berhasil disimpan.");
    },
    [showToast]
  );

  const createTransaction = useCallback(
    async ({
      items,
      paymentMethod,
      amountPaid,
    }: {
      items: TransactionItem[];
      paymentMethod: PaymentMethod;
      amountPaid: number;
    }): Promise<Transaction | null> => {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, paymentMethod, amountPaid }),
      });
      const json = (await res.json()) as {
        transaction?: Transaction;
        fruits?: Fruit[];
        error?: string;
      };

      if (!res.ok || !json.transaction) {
        showToast(
          "Transaksi gagal",
          json.error ?? "Gagal memproses pembayaran.",
          "error"
        );
        return null;
      }

      setTransactions((prev) => [json.transaction!, ...prev]);
      if (json.fruits) {
        setFruits(json.fruits);
      }

      return json.transaction;
    },
    [showToast]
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
    async (
      id: string,
      payload: Omit<StaffUser, "id" | "initials" | "lastLogin">
    ) => {
      const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { user?: StaffUser; error?: string };

      if (!res.ok || !json.user) {
        showToast(
          "Gagal menyimpan pengguna",
          json.error ?? "Terjadi kesalahan saat menyimpan pengguna.",
          "error"
        );
        return;
      }

      setUsers((prev) => prev.map((u) => (u.id === id ? json.user! : u)));
      showToast("Data berhasil disimpan", "Informasi pengguna telah diperbarui.");
    },
    [showToast]
  );

  const deleteUser = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        showToast(
          "Gagal menghapus pengguna",
          json.error ?? "Terjadi kesalahan saat menghapus pengguna.",
          "error"
        );
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast("Pengguna dihapus", "Akun pengguna telah dihapus dari tim toko.");
    },
    [showToast]
  );

  const updateSettings = useCallback(
    async (next: StoreSettings) => {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const json = (await res.json()) as {
        settings?: StoreSettings;
        error?: string;
      };

      if (!res.ok || !json.settings) {
        showToast(
          "Gagal menyimpan pengaturan",
          json.error ?? "Terjadi kesalahan saat menyimpan pengaturan.",
          "error"
        );
        return;
      }

      setSettings(json.settings);
      showToast(
        "Data berhasil disimpan",
        `Pengaturan toko ${json.settings.storeName} telah diperbarui.`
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
        isLoadingData,
        globalSearch,
        setGlobalSearch,
        setActiveUserById: setActiveUserId,
        setSessionDisplayName,
        refreshAll,
        clearSession,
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
