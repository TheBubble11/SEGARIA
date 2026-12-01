import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { StoreProvider } from "@/context/StoreContext";
import { ToastViewport } from "@/components/ui/Primitives";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "SEGARIA — Sistem Penjualan Toko Buah",
  description:
    "Aplikasi kasir (POS) dan manajemen stok toko buah SEGARIA.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F6F8F7] text-[#14221A]">
        <AuthProvider>
          <StoreProvider>
            {children}
            <ToastViewport />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}