"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const DAYS_HEADER = ["S", "S", "R", "K", "J", "S", "M"];

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  // Convert Sunday(0)..Saturday(6) into Monday(0)..Sunday(6)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: { day: number; outside?: boolean }[] = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, outside: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d });
  }
  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    cells.push({ day: nextDay++, outside: true });
  }
  return cells;
}

export function DatePickerCard({
  mode = "single",
  selectedDay,
  selectedYear,
  selectedMonth,
  rangeStart = 1,
  rangeEnd = 7,
  onSelectDay,
  onSelectDate,
  onSelectRange,
  onSelectDateRange,
}: {
  mode?: "single" | "range";
  selectedDay?: number;
  selectedYear?: number;
  selectedMonth?: number;
  rangeStart?: number;
  rangeEnd?: number;
  onSelectDay?: (day: number) => void;
  onSelectDate?: (date: Date) => void;
  onSelectRange?: (start: number, end: number) => void;
  onSelectDateRange?: (startDate: Date, endDate: Date) => void;
}) {
  const now = new Date();
  const [viewYear, setViewYear] = useState<number>(
    selectedYear ?? now.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    selectedMonth ?? now.getMonth()
  );
  const [tempStart, setTempStart] = useState<number>(rangeStart);
  const [tempEnd, setTempEnd] = useState<number>(rangeEnd);

  const grid = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "id-ID",
    { month: "long", year: "numeric" }
  );

  const shortMonth = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "id-ID",
    { month: "short", year: "numeric" }
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleClickDay = (day: number) => {
    if (mode === "single") {
      onSelectDay?.(day);
      onSelectDate?.(new Date(viewYear, viewMonth, day));
      return;
    }
    if (day < tempStart || tempEnd !== tempStart) {
      setTempStart(day);
      setTempEnd(day);
      onSelectRange?.(day, day);
      onSelectDateRange?.(
        new Date(viewYear, viewMonth, day),
        new Date(viewYear, viewMonth, day, 23, 59, 59, 999)
      );
    } else {
      setTempEnd(day);
      onSelectRange?.(tempStart, day);
      onSelectDateRange?.(
        new Date(viewYear, viewMonth, tempStart),
        new Date(viewYear, viewMonth, day, 23, 59, 59, 999)
      );
    }
  };

  const activeDay = selectedDay ?? now.getDate();

  return (
    <div className="w-[264px] rounded-2xl border border-[#DCE4DF] bg-white p-4 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrevMonth}
          className="rounded-lg p-1 text-[#6A7B71] hover:bg-[#F0F4F1] cursor-pointer"
          aria-label="Bulan sebelumnya"
        >
          <ChevronLeftIcon size={15} />
        </button>
        <span className="text-sm font-semibold text-[#14221A]">{monthLabel}</span>
        <button
          type="button"
          onClick={goNextMonth}
          className="rounded-lg p-1 text-[#6A7B71] hover:bg-[#F0F4F1] cursor-pointer"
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
        {grid.map((cell, idx) => {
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

          const isSingleSelected = mode === "single" && cell.day === activeDay;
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
          ? `${activeDay} ${monthLabel}`
          : `${tempStart} ${shortMonth} — ${tempEnd} ${shortMonth}`}
      </div>
    </div>
  );
}
