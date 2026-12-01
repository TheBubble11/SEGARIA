"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  EyeIcon,
  EyeOffIcon,
  LeafIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import { Button, Modal } from "@/components/ui/Primitives";
import { useStore } from "@/context/StoreContext";

export function LoginView() {
  const router = useRouter();
  const {
    settings,
    users,
    setActiveUserById,
    setSessionDisplayName,
    addUser,
    showToast,
  } = useStore();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Modal Buat Akun
  const [registerOpen, setRegisterOpen] = useState(false);
  const [regName, setRegName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<"Kasir" | "Admin">("Kasir");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();

    if (trimmed) {
      const matched = users.find(
        (u) => u.username.toLowerCase() === trimmed.toLowerCase()
      );
      if (matched) {
        setActiveUserById(matched.id);
      } else {
        setSessionDisplayName(trimmed);
      }
    }

    showToast(
      `Selamat datang di ${settings.storeName}`,
      "Berhasil masuk ke aplikasi toko buah."
    );
    router.push("/dashboard");
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regUsername.trim()) return;
    addUser({
      name: regName.trim(),
      username: regUsername.trim(),
      role: regRole,
      status: "Aktif",
    });
    setUsername(regUsername.trim());
    setPassword(regPassword);
    setRegisterOpen(false);
    setRegName("");
    setRegUsername("");
    setRegPassword("");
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

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-xs font-semibold text-[#233329]"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="h-11 w-full rounded-xl border border-[#DCE4DF] bg-white px-3.5 text-sm text-[#14221A] placeholder:text-[#9AA8A0] transition-colors focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-[#DCE4DF] bg-white pl-3.5 pr-11 text-sm text-[#14221A] placeholder:text-[#9AA8A0] transition-colors focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Tampilkan atau sembunyikan password"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7A8B81] hover:text-[#14613B] cursor-pointer"
                >
                  {showPass ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Masuk
            </Button>

            <div className="flex items-center justify-center gap-2 pt-1 text-xs text-[#73847A]">
              <span>Belum memiliki akun?</span>
              <button
                type="button"
                onClick={() => setRegisterOpen(true)}
                className="font-semibold text-[#14613B] hover:underline cursor-pointer"
              >
                Buat Akun
              </button>
            </div>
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

      {/* Modal Buat Akun */}
      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Buat Akun Staf"
        subtitle={`Daftarkan akun staf baru untuk toko ${settings.storeName}.`}
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
              Nama lengkap
            </label>
            <input
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
              Username
            </label>
            <input
              required
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
              placeholder="Masukkan username"
              className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Password
              </label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10 w-full rounded-xl border border-[#DCE4DF] px-3.5 text-sm focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#233329]">
                Role
              </label>
              <select
                value={regRole}
                onChange={(e) =>
                  setRegRole(e.target.value as "Kasir" | "Admin")
                }
                className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white px-3 text-sm focus:border-[#14613B] focus:outline-none"
              >
                <option value="Kasir">Kasir</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRegisterOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Buat Akun</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
