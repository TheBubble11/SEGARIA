"use client";

import React from "react";
import Link from "next/link";
import { AlertCircleIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Primitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8F7] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E5EBE7] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
          <AlertCircleIcon size={24} />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#14221A]">
          Terjadi kesalahan sistem
        </h1>
        <p className="mt-2 text-sm text-[#6B7C72]">
          {error.message ||
            "Halaman mengalami kendala saat memproses permintaan Anda."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button onClick={reset}>Coba Lagi</Button>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE4DF] bg-white px-4 text-sm font-semibold text-[#24342B] hover:bg-[#F5F8F6]"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
