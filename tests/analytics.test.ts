import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSalesChartData, getTransactionDate } from "@/lib/analytics";
import type { Transaction } from "@/types";

function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: "trx-1",
    code: "TRX-001",
    createdAt: new Date().toISOString(),
    date: "16 Des 2026",
    fullDate: "16 Desember 2026",
    time: "10.00",
    cashier: "Kasir Utama",
    items: [],
    totalItems: 1,
    subtotal: 100000,
    total: 100000,
    paymentMethod: "Tunai",
    amountPaid: 100000,
    change: 0,
    status: "Selesai",
    ...overrides,
  };
}

describe("analytics.ts (Sales Chart & Date Parsing)", () => {
  it("getTransactionDate returns null for missing or invalid createdAt", () => {
    assert.equal(getTransactionDate(makeTransaction({ createdAt: undefined })), null);
    assert.equal(getTransactionDate(makeTransaction({ createdAt: "invalid-date" })), null);
    const valid = getTransactionDate(makeTransaction({ createdAt: "2026-12-16T08:00:00.000Z" }));
    assert.ok(valid instanceof Date);
  });

  it("buildSalesChartData('Harian') buckets today's transactions into 2-hour slots and clamps out-of-range hours", () => {
    const now = new Date();
    const earlyMorning = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, 30);
    const midDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 15);
    const lateNight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 22, 45);
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12, 0);

    const result = buildSalesChartData(
      [
        makeTransaction({ id: "t1", createdAt: earlyMorning.toISOString(), total: 50000 }),
        makeTransaction({ id: "t2", createdAt: midDay.toISOString(), total: 600000 }),
        makeTransaction({ id: "t3", createdAt: lateNight.toISOString(), total: 80000 }),
        makeTransaction({ id: "t4", createdAt: yesterday.toISOString(), total: 999999 }),
      ],
      "Harian"
    );

    assert.equal(result.rangeLabel, "Hari ini");
    assert.equal(result.points.length, 7);
    assert.equal(result.points[0].label, "08.00");
    assert.equal(result.points[0].value, 50000);
    assert.equal(result.points[2].label, "12.00");
    assert.equal(result.points[2].value, 600000);
    assert.equal(result.points[2].highlight, true);
    assert.equal(result.points[6].label, "20.00");
    assert.equal(result.points[6].value, 80000);
    assert.equal(result.maxVal, 750000);
  });

  it("buildSalesChartData('Mingguan') aggregates last 7 days with minimum maxVal 2.000.000", () => {
    const now = new Date();
    const twoDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2, 14, 0);
    const tenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10, 14, 0);

    const result = buildSalesChartData(
      [
        makeTransaction({ id: "w1", createdAt: twoDaysAgo.toISOString(), total: 350000 }),
        makeTransaction({ id: "w2", createdAt: tenDaysAgo.toISOString(), total: 500000 }),
      ],
      "Mingguan"
    );

    assert.equal(result.rangeLabel, "7 hari terakhir");
    assert.equal(result.points.length, 7);
    assert.equal(result.points[4].value, 350000);
    assert.equal(result.points[4].transactions, 1);
    assert.equal(result.points[4].highlight, true);
    assert.equal(result.maxVal, 2000000);
  });

  it("buildSalesChartData('Bulanan') groups current month into 4 weeks and clamps day > 28 to Minggu 4", () => {
    const now = new Date();
    const day2 = new Date(now.getFullYear(), now.getMonth(), 2, 10, 0);
    const day15 = new Date(now.getFullYear(), now.getMonth(), 15, 10, 0);
    const lastDayNum = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth(), lastDayNum, 10, 0);
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 10, 10, 0);

    const result = buildSalesChartData(
      [
        makeTransaction({ id: "m1", createdAt: day2.toISOString(), total: 1200000 }),
        makeTransaction({ id: "m2", createdAt: day15.toISOString(), total: 9000000 }),
        makeTransaction({ id: "m3", createdAt: endOfMonth.toISOString(), total: 500000 }),
        makeTransaction({ id: "m4", createdAt: prevMonth.toISOString(), total: 9900000 }),
      ],
      "Bulanan"
    );

    assert.equal(result.rangeLabel, "Bulan ini");
    assert.equal(result.points.length, 4);
    assert.equal(result.points[0].value, 1200000);
    assert.equal(result.points[2].value, 9000000);
    assert.equal(result.points[2].highlight, true);
    assert.equal(result.points[3].value, 500000);
    assert.equal(result.maxVal, 11250000);
  });
});
