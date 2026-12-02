import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { ToastViewport } from "@/components/ui/Primitives";

export const metadata: Metadata = {
  title: "SEGARIA — Sistem Penjualan Toko Buah",
  description:
    "Aplikasi kasir (POS) dan manajemen stok toko buah SEGARIA.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#F6F8F7] text-[#14221A]">
        <StoreProvider>
          {children}
          <ToastViewport />
        </StoreProvider>
      </body>
    </html>
  );
}
