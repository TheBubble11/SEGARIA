"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AppleIcon,
  BasketIcon,
  BellIcon,
  BoxesIcon,
  ChevronDownIcon,
  DashboardIcon,
  HistoryIcon,
  LeafIcon,
  LogoutIcon,
  MenuIcon,
  ReportIcon,
  SettingsIcon,
  UsersIcon,
  XIcon,
} from "@/components/ui/icons";
import { SearchBar, StatusBadge } from "@/components/ui/Primitives";
import { useStore } from "@/context/StoreContext";
import { getStockStatus } from "@/lib/format";

const MAIN_MENU = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardIcon },
  { label: "Data Buah", href: "/buah", icon: AppleIcon },
  { label: "Stok", href: "/stok", icon: BoxesIcon },
  { label: "Transaksi", href: "/transaksi", icon: BasketIcon },
  { label: "Riwayat", href: "/riwayat", icon: HistoryIcon },
  { label: "Laporan", href: "/laporan", icon: ReportIcon },
  { label: "Pengguna", href: "/pengguna", icon: UsersIcon },
];

const BOTTOM_MENU = [
  { label: "Pengaturan", href: "/pengaturan", icon: SettingsIcon },
  { label: "Logout", href: "/logout", icon: LogoutIcon },
];

export function AppShell({
  title,
  hideTopBar = false,
  hideSearch = false,
  children,
}: {
  title?: string;
  hideTopBar?: boolean;
  hideSearch?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    fruits,
    users,
    activeUser,
    setActiveUserById,
    settings,
    globalSearch,
    setGlobalSearch,
  } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const lowStockFruits = useMemo(
    () => fruits.filter((f) => f.stock <= f.minStock),
    [fruits]
  );

  const handleGlobalSearch = (val: string) => {
    setGlobalSearch(val);
    if (val.trim() && pathname === "/dashboard") {
      // Tetap responsif saat mengetik di topbar
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#14613B] text-white">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 pt-6 pb-7">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/15">
            <LeafIcon size={21} />
          </div>
          <div>
            <div className="text-lg font-bold leading-tight tracking-tight">
              {settings.storeName}
            </div>
            <div className="text-[11px] text-white/75">
              {settings.storeSubtitle}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
          aria-label="Tutup menu"
        >
          <XIcon size={18} />
        </button>
      </div>

      {/* Main Nav */}
      <div className="flex-1 overflow-y-auto px-3.5">
        <div className="mb-2 px-3 text-[10px] font-semibold tracking-wider text-white/60 uppercase">
          Menu Utama
        </div>
        <nav className="space-y-1">
          {MAIN_MENU.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-white font-semibold text-[#14613B] shadow-xs"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Nav */}
      <div className="border-t border-white/10 px-3.5 pt-3 pb-4">
        <nav className="space-y-1">
          {BOTTOM_MENU.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-white font-semibold text-[#14613B] shadow-xs"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 px-3.5 text-[11px] text-white/55">
          {settings.storeName} POS • Versi 1.0
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F6F8F7]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-[236px] shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0C1912]/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[250px] max-w-[80vw]">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[236px]">
        {/* Mobile floating trigger when TopBar is hidden (e.g., POS) */}
        {hideTopBar && (
          <div className="no-print flex items-center justify-between border-b border-[#E5EBE7] bg-white px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex items-center gap-2 rounded-lg p-1.5 text-[#14221A] hover:bg-[#F0F5F2]"
            >
              <MenuIcon size={20} />
              <span className="text-sm font-semibold">{settings.storeName}</span>
            </button>
            <span className="text-xs font-medium text-[#14613B]">
              {activeUser.name.split(" ")[0]} • {activeUser.role}
            </span>
          </div>
        )}

        {/* Top Navbar (Prototype Page 23) */}
        {!hideTopBar && (
          <header className="no-print sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[#E5EBE7] bg-white/95 px-4 backdrop-blur-xs sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-[#425349] hover:bg-[#F0F4F1] lg:hidden"
                aria-label="Buka menu"
              >
                <MenuIcon size={20} />
              </button>
              <h1 className="text-xl font-bold tracking-tight text-[#14221A] sm:text-2xl">
                {title ?? "Dashboard"}
              </h1>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              {!hideSearch && (
                <div className="hidden w-56 md:block lg:w-64">
                  <SearchBar
                    value={globalSearch}
                    onChange={handleGlobalSearch}
                    placeholder={`Cari di ${settings.storeName}...`}
                  />
                </div>
              )}

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifikasi stok"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#4D5E54] transition-colors hover:bg-[#F0F5F2] hover:text-[#14613B] cursor-pointer"
                >
                  <BellIcon size={19} />
                  {lowStockFruits.length > 0 && (
                    <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#EA580C] ring-2 ring-white" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#DCE4DF] bg-white p-4 shadow-xl">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#14221A]">
                        Peringatan Stok
                      </span>
                      <span className="rounded-full bg-[#E8F5EE] px-2 py-0.5 text-[11px] font-medium text-[#14613B]">
                        {lowStockFruits.length} item
                      </span>
                    </div>
                    {lowStockFruits.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#6B7C72]">
                        {fruits.length === 0
                          ? "Belum ada data stok buah."
                          : "Semua stok buah dalam kondisi aman."}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {lowStockFruits.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between rounded-xl bg-[#F7FAF8] px-3 py-2"
                          >
                            <div>
                              <div className="text-xs font-semibold text-[#14221A]">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-[#6A7B71]">
                                Sisa {item.stock} {item.unit}
                              </div>
                            </div>
                            <StatusBadge
                              label={getStockStatus(item.stock, item.minStock)}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        router.push("/stok");
                      }}
                      className="mt-3 w-full rounded-xl bg-[#EEF5F1] py-2 text-xs font-semibold text-[#14613B] hover:bg-[#E1EFE7] cursor-pointer"
                    >
                      Kelola Stok Sekarang →
                    </button>
                  </div>
                )}
              </div>

              <div className="hidden h-6 w-px bg-[#E5EBE7] sm:block" />

              {/* Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition-colors hover:bg-[#F3F7F4] cursor-pointer"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E5F2EA] text-xs font-bold text-[#14613B]">
                    {activeUser.initials}
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-sm font-semibold leading-tight text-[#14221A]">
                      {activeUser.role === "Admin"
                        ? "Admin"
                        : activeUser.name.split(" ")[0]}
                    </div>
                    <div className="text-[11px] text-[#6E7E75]">
                      {activeUser.role === "Admin" ? "Administrator" : "Kasir"}
                    </div>
                  </div>
                  <ChevronDownIcon
                    size={15}
                    className="hidden text-[#7A8B81] sm:block"
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#DCE4DF] bg-white p-2 shadow-xl">
                    {users.length > 0 && (
                      <>
                        <div className="px-3 py-2">
                          <div className="text-[11px] font-medium text-[#8A9990] uppercase">
                            Akun Terdaftar
                          </div>
                        </div>
                        {users.slice(0, 4).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setActiveUserById(u.id);
                              setProfileOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                              u.id === activeUser.id
                                ? "bg-[#E8F5EE] font-semibold text-[#14613B]"
                                : "text-[#2A3B31] hover:bg-[#F5F8F6]"
                            }`}
                          >
                            <div>
                              <div>{u.name}</div>
                              <div className="text-[10px] opacity-75">
                                {u.role} • {u.username}
                              </div>
                            </div>
                            {u.id === activeUser.id && (
                              <span className="h-2 w-2 rounded-full bg-[#14613B]" />
                            )}
                          </button>
                        ))}
                        <div className="my-1.5 border-t border-[#EBF0ED]" />
                      </>
                    )}
                    <Link
                      href="/pengguna"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-medium text-[#2A3B31] hover:bg-[#F5F8F6]"
                    >
                      Kelola Pengguna
                    </Link>
                    <Link
                      href="/pengaturan"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-medium text-[#2A3B31] hover:bg-[#F5F8F6]"
                    >
                      Pengaturan Toko
                    </Link>
                    <Link
                      href="/logout"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      Keluar (Logout)
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
