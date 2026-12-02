"use client";

import React, { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const DAYS_HEADER = ["S", "S", "R", "K", "J", "S", "M"];

const OCTOBER_2026_GRID: { day: number; outside?: boolean }[] = [
  { day: 28, outside: true },
  { day: 29, outside: true },
  { day: 30, outside: true },
  ...Array.from({ length: 31 }, (_, i) => ({ day: i + 1 })),
  { day: 1, outside: true },
];

export function DatePickerCard({
  mode = "single",
  selectedDay = 27,
  rangeStart = 21,
  rangeEnd = 27,
  onSelectDay,
  onSelectRange,
}: {
  mode?: "single" | "range";
  selectedDay?: number;
  rangeStart?: number;
  rangeEnd?: number;
  onSelectDay?: (day: number) => void;
  onSelectRange?: (start: number, end: number) => void;
}) {
  const [monthLabel] = useState("Oktober 2026");
  const [tempStart, setTempStart] = useState<number>(rangeStart);
  const [tempEnd, setTempEnd] = useState<number>(rangeEnd);

  const handleClickDay = (day: number) => {
    if (mode === "single") {
      onSelectDay?.(day);
      return;
    }
    if (day < tempStart || tempEnd !== tempStart) {
      setTempStart(day);
      setTempEnd(day);
      onSelectRange?.(day, day);
    } else {
      setTempEnd(day);
      onSelectRange?.(tempStart, day);
    }
  };

  return (
    <div className="w-[264px] rounded-2xl border border-[#DCE4DF] bg-white p-4 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          className="rounded-lg p-1 text-[#6A7B71] hover:bg-[#F0F4F1]"
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeftIcon size={15} />
        </button>
        <span className="text-sm font-semibold text-[#14221A]">{monthLabel}</span>
        <button
          type="button"
          className="rounded-lg p-1 text-[#6A7B71] hover:bg-[#F0F4F1]"
          aria-label="Bulan berikutnya"
        >
          <ChevronRightIcon size={15} />
        </button>
      </div>

      <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium text-[#8A9990]">
        {DAYS_HEADER.map((d, idx) => (
          <div key={idx} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {OCTOBER_2026_GRID.map((cell, idx) => {
          if (cell.outside) {
            return (
              <div
                key={`out-${idx}`}
                className="flex h-8 items-center justify-center text-[#B6C2BA]"
              >
                {cell.day}
              </div>
            );
          }

          const isSingleSelected = mode === "single" && cell.day === selectedDay;
          const isRangeEnd = mode === "range" && cell.day === tempEnd;
          const isInRange =
            mode === "range" && cell.day >= tempStart && cell.day < tempEnd;

          return (
            <button
              key={`in-${cell.day}`}
              type="button"
              onClick={() => handleClickDay(cell.day)}
              className={`flex h-8 w-full items-center justify-center rounded-lg font-medium transition-colors cursor-pointer ${
                isSingleSelected || isRangeEnd
                  ? "bg-[#14613B] text-white"
                  : isInRange
                    ? "bg-[#E5F3EB] text-[#14613B]"
                    : "text-[#1E2E25] hover:bg-[#F0F5F2]"
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 border-t border-[#EBF0ED] pt-2.5 text-xs text-[#64756B]">
        {mode === "single"
          ? `${selectedDay} Oktober 2026`
          : `${tempStart} Okt 2026 — ${tempEnd} Okt 2026`}
      </div>
    </div>
  );
}
