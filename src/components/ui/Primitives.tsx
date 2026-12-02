"use client";

import React, { useEffect } from "react";
import {
  AlertCircleIcon,
  BasketIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  XIcon,
} from "./icons";
import { useStore } from "@/context/StoreContext";

// ---- BADGE (Prototype Page 27) ----
export type BadgeTone = "green" | "amber" | "red" | "gray";

const BADGE_STYLES: Record<BadgeTone, { wrap: string; dot: string }> = {
  green: {
    wrap: "bg-[#E8F5EE] text-[#14613B]",
    dot: "bg-[#15803D]",
  },
  amber: {
    wrap: "bg-[#FEF3C7] text-[#B45309]",
    dot: "bg-[#D97706]",
  },
  red: {
    wrap: "bg-[#FEE2E2] text-[#B91C1C]",
    dot: "bg-[#DC2626]",
  },
  gray: {
    wrap: "bg-[#EFF3F0] text-[#5B6B62]",
    dot: "bg-[#8A9990]",
  },
};

export function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const resolvedTone: BadgeTone =
    tone ??
    (label === "Aman" || label === "Selesai" || label === "Aktif" || label === "Lunas"
      ? "green"
      : label === "Menipis" || label === "Menunggu pembayaran" || label === "Menunggu"
        ? "amber"
        : label === "Habis" || label === "Dibatalkan"
          ? "red"
          : "gray");

  const style = BADGE_STYLES[resolvedTone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {label}
    </span>
  );
}

// ---- BUTTON (Prototype Page 18) ----
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#14613B]/30 disabled:cursor-not-allowed";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[#14613B] text-white hover:bg-[#0F4E2F] active:bg-[#0C3D25] disabled:bg-[#E7ECE9] disabled:text-[#8A9990]",
    secondary:
      "bg-[#EEF2EF] text-[#24362C] hover:bg-[#E2E9E4] disabled:bg-[#F3F5F4] disabled:text-[#9AA8A0]",
    danger:
      "bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] disabled:opacity-50",
    outline:
      "border border-[#DCE4DF] bg-white text-[#1D2D24] hover:bg-[#F5F8F6] hover:border-[#C7D4CC] disabled:opacity-50",
    ghost: "text-[#5A6B61] hover:bg-[#EEF2EF] hover:text-[#14221A]",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "h-9 px-3.5 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-11 px-5 text-sm",
  };

  return (
    <button
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// ---- SEARCH BAR (Prototype Page 20) ----
export function SearchBar({
  value,
  onChange,
  placeholder = "Cari...",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <SearchIcon
        size={16}
        className="pointer-events-none absolute left-3.5 text-[#8A9990]"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-[#DCE4DF] bg-white pl-10 pr-9 text-sm text-[#14221A] placeholder:text-[#8A9990] transition-colors focus:border-[#14613B] focus:outline-none focus:ring-2 focus:ring-[#14613B]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus pencarian"
          className="absolute right-2.5 rounded-md p-1 text-[#8A9990] hover:bg-[#F0F4F1] hover:text-[#14221A]"
        >
          <XIcon size={14} />
        </button>
      )}
    </div>
  );
}

// ---- SUMMARY CARD (Prototype Page 25) ----
export function SummaryCard({
  label,
  value,
  subtext,
  subtextTone = "muted",
  icon,
}: {
  label: string;
  value: string;
  subtext: string;
  subtextTone?: "green" | "amber" | "red" | "muted";
  icon: React.ReactNode;
}) {
  const toneClass =
    subtextTone === "green"
      ? "text-[#14613B] font-medium"
      : subtextTone === "amber"
        ? "text-[#B45309]"
        : subtextTone === "red"
          ? "text-[#B91C1C]"
          : "text-[#6D7D74]";

  return (
    <div className="rounded-2xl border border-[#E5EBE7] bg-white p-5 transition-shadow hover:shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[#66766D]">{label}</span>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDF5F0] text-[#14613B]">
          {icon}
        </div>
      </div>
      <div className="mt-2.5 text-2xl font-bold tracking-tight text-[#14221A] tabular-nums">
        {value}
      </div>
      <p className={`mt-1.5 text-xs ${toneClass}`}>{subtext}</p>
    </div>
  );
}

// ---- PAGINATION (Prototype Pages 26 & 32) ----
export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  const pages = Array.from({ length: Math.max(1, totalPages) }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-3 border-t border-[#EBF0ED] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs text-[#6E7E75]">
        Menampilkan {start}–{end} dari {totalItems} data
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Halaman sebelumnya"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#5A6B61] transition-colors hover:bg-[#EFF4F1] disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
        >
          <ChevronLeftIcon size={15} />
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium transition-colors cursor-pointer ${
              page === currentPage
                ? "bg-[#14613B] text-white shadow-xs"
                : "text-[#4D5E54] hover:bg-[#EFF4F1]"
            }`}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Halaman berikutnya"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#5A6B61] transition-colors hover:bg-[#EFF4F1] disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
        >
          <ChevronRightIcon size={15} />
        </button>
      </div>
    </div>
  );
}

// ---- MODAL (Prototype Page 28) ----
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  hideHeader = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidthClass?: string;
  hideHeader?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1912]/45 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl border border-[#E5EBE7]`}
      >
        {!hideHeader && (
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              {title && (
                <h2 className="text-lg font-bold text-[#14221A]">{title}</h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-sm text-[#6A7B71]">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal"
              className="rounded-lg p-1.5 text-[#7A8B81] transition-colors hover:bg-[#F0F4F1] hover:text-[#14221A] cursor-pointer"
            >
              <XIcon size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// ---- TOAST VIEWPORT (Prototype Page 29) ----
export function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 shadow-lg ${
            toast.variant === "error"
              ? "border-[#FECACA]"
              : toast.variant === "info"
                ? "border-[#BFDBFE]"
                : "border-[#C6E5D4]"
          }`}
        >
          <div
            className={`mt-0.5 shrink-0 ${
              toast.variant === "error"
                ? "text-[#DC2626]"
                : toast.variant === "info"
                  ? "text-[#2563EB]"
                  : "text-[#14613B]"
            }`}
          >
            {toast.variant === "error" ? (
              <AlertCircleIcon size={20} />
            ) : (
              <CheckCircleIcon size={20} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#14221A]">{toast.title}</p>
            <p className="mt-0.5 text-xs text-[#64756B]">{toast.description}</p>
          </div>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => dismissToast(toast.id)}
            className="rounded-md p-1 text-[#8A9990] hover:bg-[#F1F5F2] hover:text-[#14221A] cursor-pointer"
          >
            <XIcon size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ---- STATE CARDS (Prototype Pages 33–36) ----
export function EmptyStateCard({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5EBE7] bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF5F0] text-[#14613B]">
        <BasketIcon size={22} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#14221A]">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-[#6B7C72]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function LoadingStateCard({
  title = "Memuat data...",
  description = "Mohon tunggu sebentar.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5EBE7] bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF5F0]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#14613B] border-t-transparent" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#14221A]">{title}</h3>
      <p className="mt-1 text-sm text-[#6B7C72]">{description}</p>
    </div>
  );
}

export function SuccessStateCard({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5EBE7] bg-white px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F5EE] text-[#14613B]">
        <CheckIcon size={22} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#14221A]">{title}</h3>
      <p className="mt-1 text-sm text-[#6B7C72]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorStateCard({
  title = "Data gagal dimuat",
  description = "Periksa jaringan internet toko Anda.",
  actionLabel = "Muat Ulang",
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5EBE7] bg-white px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
        <AlertCircleIcon size={22} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#14221A]">{title}</h3>
      <p className="mt-1 text-sm text-[#6B7C72]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
