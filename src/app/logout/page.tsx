"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { LogoutIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";

export default function LogoutPage() {
  const router = useRouter();
  const { activeUser, settings, clearSession, showToast } = useStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      const currentName = activeUser.name;
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        showToast("Gagal keluar", json.error ?? "Gagal logout", "error");
        return;
      }

      clearSession();
      showToast(
        "Berhasil keluar",
        `Anda telah keluar dari akun ${currentName}.`
      );
      router.refresh();
      router.push("/login");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <AppShell title="Logout" hideSearch>
      <div className="flex min-h-[calc(100vh-72px)] flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-[460px] rounded-3xl border border-[#E5EBE7] bg-white p-8 text-center shadow-xs sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5F0] text-[#14613B]">
            <LogoutIcon size={21} />
          </div>

          <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#14221A]">
            Keluar dari akun?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7C72]">
            Anda akan keluar dari aplikasi {settings.storeName}.
            <br />
            Silakan masuk kembali untuk melanjutkan aktivitas.
          </p>

          <div className="mt-6 rounded-2xl bg-[#F4F8F5] px-5 py-4 text-left">
            <div className="text-[10px] font-semibold tracking-wider text-[#7A8B81] uppercase">
              Akun Saat Ini
            </div>
            <div className="mt-1 text-sm font-bold text-[#14221A]">
              {activeUser.name} •{" "}
              {activeUser.role === "Admin" ? "Admin/Pemilik" : "Kasir"}
            </div>
          </div>

          <p className="mt-5 text-xs text-[#73847A]">
            Pastikan seluruh transaksi sudah diselesaikan sebelum keluar dari
            aplikasi.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              size="lg"
              disabled={isLoggingOut}
              onClick={() =>
                router.push(
                  activeUser.role === "Kasir" ? "/transaksi" : "/dashboard"
                )
              }
            >
              Batal
            </Button>
            <Button
              size="lg"
              disabled={isLoggingOut}
              onClick={handleConfirmLogout}
            >
              {isLoggingOut ? (
                <>
                  <Spinner size="xs" />
                  <span>Keluar...</span>
                </>
              ) : (
                "Ya, logout"
              )}
            </Button>
          </div>
        </div>

        <p className="mt-6 text-xs text-[#8A9990]">
          {settings.storeName} POS • {settings.storeSubtitle}
        </p>
      </div>
    </AppShell>
  );
}
