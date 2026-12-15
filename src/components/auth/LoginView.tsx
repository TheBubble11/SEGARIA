"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  EyeIcon,
  EyeOffIcon,
  LeafIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Primitives";
import { Spinner } from "@/components/ui/Feedback";
import { useStore } from "@/context/StoreContext";
import {
  validateLoginInput,
  type LoginApiResponse,
} from "@/lib/auth-validation";

export function LoginView() {
  const router = useRouter();
  const { settings, refreshAll, showToast } = useStore();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const validation = validateLoginInput(identifier, password);
    if (!validation.ok) {
      setErrorMsg(validation.error);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: validation.identifier, password }),
      });

      const json = (await res.json()) as LoginApiResponse;

      if (!res.ok || !json.user) {
        const msg = json.error ?? "Email/Username atau Kata Sandi salah";
        setErrorMsg(msg);
        showToast("Login gagal", msg, "error");
        return;
      }

      const okMsg = json.message ?? "Login Berhasil";
      setSuccessMsg(okMsg);
      await refreshAll();

      showToast(
        okMsg,
        `Selamat datang, ${json.user.name} (${
          json.user.role === "Admin" ? "Admin/Pemilik" : "Kasir"
        }).`
      );

      router.refresh();
      router.push(json.user.role === "Kasir" ? "/transaksi" : "/dashboard");
    } catch {
      const msg = "Gagal terhubung ke server backend. Silakan coba lagi.";
      setErrorMsg(msg);
      showToast("Login gagal", msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8F7] px-4 py-10">
      <div className="grid w-full max-w-[920px] overflow-hidden rounded-3xl border border-[#E2EAE5] bg-white shadow-[0_14px_45px_rgba(20,97,59,0.07)] md:grid-cols-2">
        {/* Left Visual Panel */}
        <div className="flex flex-col justify-between bg-[#EDF6F0] p-8 sm:p-11">
          <div className="overflow-hidden rounded-2xl bg-[#DFF0E4] shadow-xs">
            <img
              src="/images/hero-fruits.jpg"
              alt="Buah segar SEGARIA"
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="mt-7">
            <h2 className="text-2xl font-bold leading-snug tracking-tight text-[#14221A] sm:text-[26px]">
              Segarnya buah,
              <br />
              mudahnya berjualan.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5C6E63]">
              Kelola toko dan layani pelanggan dengan lebih cepat, setiap hari.
            </p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center bg-white p-8 sm:p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F5EE] text-[#14613B]">
              <LeafIcon size={22} />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-[#14221A]">
                {settings.storeName}
              </div>
              <div className="text-xs text-[#6B7C72]">
                {settings.storeSubtitle}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h1 className="text-2xl font-bold tracking-tight text-[#14221A]">
              Selamat Datang
            </h1>
            <p className="mt-1 text-sm text-[#6B7C72]">
              Masuk untuk memulai aktivitas toko.
            </p>
          </div>

          <form onSubmit={handleLogin} noValidate className="mt-7 space-y-5">
            {successMsg && (
              <div
                role="status"
                className="rounded-xl border border-[#BBF7D0] bg-[#E8F5EE] px-3.5 py-2.5 text-xs font-medium text-[#14613B]"
              >
                {successMsg}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-xs font-semibold text-[#233329]"
              >
                Email atau Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="admin atau kasir"
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm text-[#14221A] placeholder:text-[#9AA8A0] transition-colors focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-[#233329]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-xl border border-[#DCE4DF] bg-white pl-3.5 pr-11 text-sm text-[#14221A] placeholder:text-[#9AA8A0] transition-colors focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Tampilkan atau sembunyikan password"
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#7A8B81] hover:text-[#14613B]"
                >
                  {showPass ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner size="xs" />
                  <span>Memproses...</span>
                </>
              ) : (
                "Masuk"
              )}
            </Button>

            <p className="pt-1 text-center text-xs text-[#73847A]">
              Masuk sebagai Admin/Pemilik atau Kasir toko {settings.storeName}.
            </p>
          </form>
        </div>
      </div>

      {/* Bottom caption */}
      <div className="mt-6 flex items-center gap-2 text-xs text-[#7A8B81]">
        <ShieldCheckIcon size={15} className="text-[#14613B]" />
        <span>
          Sistem Penjualan Toko Buah • Akses khusus staf {settings.storeName}
        </span>
      </div>
    </div>
  );
}
