"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
} from "./icons";
import { Button } from "./Primitives";

export function Spinner({
  size = "sm",
  className = "",
}: {
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const dims = {
    xs: "h-3.5 w-3.5 border-[2px]",
    sm: "h-4 w-4 border-[2px]",
    md: "h-5 w-5 border-2",
    lg: "h-7 w-7 border-[2.5px]",
  }[size];

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 animate-spin rounded-full border-current border-t-transparent ${dims} ${className}`}
    />
  );
}

export function LoadingPopup() {
  const { isLoadingData, busyMessage } = useStore();

  if (!isLoadingData && !busyMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed top-5 left-1/2 z-[65] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#DCE5DF] bg-white px-4 py-2 text-xs font-semibold text-[#14221A] shadow-lg"
    >
      <Spinner size="xs" className="text-[#14613B]" />
      <span>{busyMessage ?? "Memuat..."}</span>
    </div>
  );
}

export type StatusBannerVariant =
  | "loading"
  | "info"
  | "success"
  | "warning"
  | "error";

export function StatusBanner({
  variant = "info",
  title,
  message,
  actionLabel,
  onAction,
  className = "",
}: {
  variant?: StatusBannerVariant;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  const styles: Record<StatusBannerVariant, string> = {
    loading: "border-[#CFE4D8] bg-[#EFF7F2] text-[#14613B]",
    info: "border-[#DCE6E0] bg-[#F4F8F5] text-[#2B4336]",
    success: "border-[#C6E5D4] bg-[#E8F5EE] text-[#14613B]",
    warning: "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
    error: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
  };

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${styles[variant]} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 shrink-0">
          {variant === "loading" && <Spinner size="xs" />}
          {variant === "info" && <ShieldCheckIcon size={16} />}
          {variant === "success" && <CheckCircleIcon size={16} />}
          {variant === "warning" && <AlertTriangleIcon size={16} />}
          {variant === "error" && <AlertCircleIcon size={16} />}
        </div>
        <div>
          {title && <div className="font-semibold">{title}</div>}
          <p className={title ? "mt-0.5 opacity-90" : "font-medium"}>
            {message}
          </p>
        </div>
      </div>

      {actionLabel && onAction && (
        <Button
          type="button"
          size="sm"
          variant={variant === "error" ? "danger" : "secondary"}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
