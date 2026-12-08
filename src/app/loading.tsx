import React from "react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8F7] px-4">
      <div className="flex items-center gap-2.5 rounded-full border border-[#DCE5DF] bg-white px-5 py-2.5 text-xs font-semibold text-[#14221A] shadow-md">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#14613B] border-t-transparent" />
        <span>Memuat...</span>
      </div>
    </div>
  );
}
