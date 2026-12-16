import { NextResponse, type NextRequest } from "next/server";
import {
  mapDbTransaction,
  requireAdmin,
  type DbTransactionRow,
} from "@/lib/server/mappers";
import { buildSalesChartData } from "@/lib/analytics";
import { roundQuantity } from "@/lib/format";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const periodParam = request.nextUrl.searchParams.get("period") ?? "Mingguan";
  const period: "Harian" | "Mingguan" | "Bulanan" =
    periodParam === "Harian" || periodParam === "Bulanan"
      ? periodParam
      : "Mingguan";

  const { data, error } = await auth.supabase
    .from("transactions")
    .select("*, transaction_items(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat laporan penjualan." },
      { status: 500 }
    );
  }

  const transactions = ((data ?? []) as DbTransactionRow[]).map(mapDbTransaction);
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalTransactions = transactions.length;
  const totalItemsSold = transactions.reduce((sum, t) => sum + t.totalItems, 0);

  const productMap = new Map<
    string,
    { name: string; qty: number; unit: string; revenue: number }
  >();
  for (const trx of transactions) {
    for (const item of trx.items) {
      const existing = productMap.get(item.fruitId);
      if (existing) {
        existing.qty = roundQuantity(existing.qty + item.quantity);
        existing.revenue += item.subtotal;
      } else {
        productMap.set(item.fruitId, {
          name: item.name,
          qty: item.quantity,
          unit: item.unit,
          revenue: item.subtotal,
        });
      }
    }
  }

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const chart = buildSalesChartData(transactions, period);

  return NextResponse.json({
    totalRevenue,
    totalTransactions,
    totalItemsSold,
    topProducts,
    chart,
  });
}
