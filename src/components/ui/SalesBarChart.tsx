"use client";

import React, { useState } from "react";
import type { SalesChartPoint } from "@/types";
import { formatRupiah } from "@/lib/format";

export function SalesBarChart({
  points,
  maxVal,
  height = 190,
}: {
  points: SalesChartPoint[];
  maxVal: number;
  height?: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const allZero = points.every((p) => p.value === 0);

  const ticks = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0];

  const formatTick = (val: number) => {
    if (val === 0) return "Rp0";
    if (val >= 1000000) {
      const jt = val / 1000000;
      return `Rp${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")} jt`;
    }
    return `Rp${Math.round(val / 1000)} rb`;
  };

  return (
    <div className="relative flex items-end gap-4">
      {/* Y-Axis labels */}
      <div
        className="flex shrink-0 flex-col justify-between pb-6 text-right text-[11px] text-[#8A9990] tabular-nums"
        style={{ height: height + 26 }}
      >
        {ticks.map((tick, idx) => (
          <span key={idx}>{formatTick(tick)}</span>
        ))}
      </div>

      {/* Bars Area */}
      <div className="relative flex flex-1 items-end gap-2.5 sm:gap-4">
        {/* Subtle horizontal baseline grid */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between"
          style={{ height }}
        >
          {ticks.map((_, idx) => (
            <div
              key={idx}
              className="w-full border-t border-dashed border-[#EBF0ED]"
            />
          ))}
        </div>

        {/* Empty overlay message when all values are 0 */}
        {allZero && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center"
            style={{ height }}
          >
            <span className="rounded-full border border-[#E2EAE5] bg-white/95 px-4 py-1.5 text-xs font-medium text-[#6B7C72] shadow-2xs">
              Belum ada data penjualan
            </span>
          </div>
        )}

        {points.map((point, idx) => {
          const pct =
            point.value <= 0
              ? 0
              : Math.max(8, Math.round((point.value / maxVal) * 100));
          const isHovered = hoveredIdx === idx && point.value > 0;
          const isPrimary = point.highlight && point.value > 0;

          return (
            <div
              key={point.label}
              className="group relative flex flex-1 flex-col items-center"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {isHovered && (
                <div className="pointer-events-none absolute -top-14 z-20 whitespace-nowrap rounded-xl bg-[#14221A] px-3 py-1.5 text-center text-white shadow-md">
                  <div className="text-xs font-semibold tabular-nums">
                    {formatRupiah(point.value)}
                  </div>
                  <div className="text-[10px] text-white/75">
                    {point.transactions} transaksi
                  </div>
                </div>
              )}

              <div
                className="relative z-[1] flex w-full items-end justify-center"
                style={{ height }}
              >
                {pct > 0 ? (
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full max-w-[68px] rounded-t-lg transition-all duration-200 ${
                      isPrimary
                        ? "bg-[#14613B] shadow-xs"
                        : isHovered
                          ? "bg-[#7BBF98]"
                          : "bg-[#C2E0CE]"
                    }`}
                  />
                ) : (
                  <div className="h-1 w-full max-w-[68px] rounded-t-sm bg-[#E7EEE9]" />
                )}
              </div>

              <span
                className={`mt-2.5 text-[11px] sm:text-xs ${
                  isPrimary
                    ? "font-semibold text-[#14613B]"
                    : "text-[#6D7D74]"
                }`}
              >
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
