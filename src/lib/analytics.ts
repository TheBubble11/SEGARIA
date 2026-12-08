import type { SalesChartPoint, Transaction } from "@/types";

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function isSameLocalDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getTransactionDate(trx: Transaction): Date | null {
  if (!trx.createdAt) return null;
  const d = new Date(trx.createdAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function buildSalesChartData(
  transactions: Transaction[],
  period: "Harian" | "Mingguan" | "Bulanan"
): { rangeLabel: string; points: SalesChartPoint[]; maxVal: number } {
  const now = new Date();

  if (period === "Harian") {
    const slots = [8, 10, 12, 14, 16, 18, 20];
    const buckets = slots.map((h) => ({
      hourStart: h,
      label: `${String(h).padStart(2, "0")}.00`,
      value: 0,
      transactions: 0,
    }));

    for (const trx of transactions) {
      const dt = getTransactionDate(trx);
      if (!dt || !isSameLocalDay(dt, now)) continue;
      const hr = dt.getHours();
      let idx = slots.findIndex((s, i) => {
        const next = slots[i + 1] ?? 24;
        return hr >= s && hr < next;
      });
      if (idx === -1) idx = hr < slots[0] ? 0 : buckets.length - 1;
      buckets[idx].value += trx.total;
      buckets[idx].transactions += 1;
    }

    const peak = Math.max(...buckets.map((b) => b.value), 0);
    const points: SalesChartPoint[] = buckets.map((b) => ({
      label: b.label,
      value: b.value,
      transactions: b.transactions,
      highlight: peak > 0 && b.value === peak,
    }));

    return {
      rangeLabel: "Hari ini",
      points,
      maxVal: Math.max(500000, Math.ceil(peak * 1.25)),
    };
  }

  if (period === "Mingguan") {
    const days: { date: Date; label: string; value: number; transactions: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      days.push({
        date: d,
        label: DAY_LABELS[d.getDay()],
        value: 0,
        transactions: 0,
      });
    }

    for (const trx of transactions) {
      const dt = getTransactionDate(trx);
      if (!dt) continue;
      const bucket = days.find((b) => isSameLocalDay(b.date, dt));
      if (bucket) {
        bucket.value += trx.total;
        bucket.transactions += 1;
      }
    }

    const peak = Math.max(...days.map((b) => b.value), 0);
    const points: SalesChartPoint[] = days.map((b) => ({
      label: b.label,
      value: b.value,
      transactions: b.transactions,
      highlight: peak > 0 && b.value === peak,
    }));

    return {
      rangeLabel: "7 hari terakhir",
      points,
      maxVal: Math.max(2000000, Math.ceil(peak * 1.25)),
    };
  }

  // Bulanan
  const weeks = [1, 2, 3, 4].map((w) => ({
    label: `Minggu ${w}`,
    value: 0,
    transactions: 0,
  }));

  for (const trx of transactions) {
    const dt = getTransactionDate(trx);
    if (
      !dt ||
      dt.getFullYear() !== now.getFullYear() ||
      dt.getMonth() !== now.getMonth()
    ) {
      continue;
    }
    const weekIdx = Math.min(3, Math.floor((dt.getDate() - 1) / 7));
    weeks[weekIdx].value += trx.total;
    weeks[weekIdx].transactions += 1;
  }

  const peak = Math.max(...weeks.map((w) => w.value), 0);
  const points: SalesChartPoint[] = weeks.map((w) => ({
    label: w.label,
    value: w.value,
    transactions: w.transactions,
    highlight: peak > 0 && w.value === peak,
  }));

  return {
    rangeLabel: "Bulan ini",
    points,
    maxVal: Math.max(10000000, Math.ceil(peak * 1.25)),
  };
}
