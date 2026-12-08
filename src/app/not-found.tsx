import React from "react";
import Link from "next/link";
import { LeafIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8F7] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E5EBE7] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5EE] text-[#14613B]">
          <LeafIcon size={24} />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-wider text-[#14613B] uppercase">
          404 • Halaman Tidak Ditemukan
        </p>
        <h1 className="mt-1.5 text-xl font-bold text-[#14221A]">
          Halaman yang Anda cari tidak tersedia
        </h1>
        <p className="mt-2 text-sm text-[#6B7C72]">
          Periksa kembali alamat URL atau kembali ke halaman utama SEGARIA.
        </p>
        <div className="mt-6 flex justify-center gap-2.5">
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#14613B] px-5 text-sm font-semibold text-white hover:bg-[#0F4E2F]"
          >
            Ke Dashboard
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE4DF] bg-white px-5 text-sm font-semibold text-[#24342B] hover:bg-[#F5F8F6]"
          >
            Halaman Login
          </Link>
        </div>
      </div>
    </div>
  );
}
