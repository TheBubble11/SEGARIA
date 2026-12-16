import { NextResponse } from "next/server";
import {
  mapDbFruit,
  mapDbTransaction,
  requireActiveStaff,
  type DbFruitRow,
  type DbTransactionRow,
} from "@/lib/server/mappers";
import { roundQuantity } from "@/lib/format";
import type { PaymentMethod, TransactionItem } from "@/types";

export async function GET() {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  const { data, error } = await auth.supabase
    .from("transactions")
    .select("*, transaction_items(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat riwayat transaksi." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    transactions: ((data ?? []) as DbTransactionRow[]).map(mapDbTransaction),
  });
}

export async function POST(request: Request) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      items?: TransactionItem[];
      paymentMethod?: PaymentMethod;
      amountPaid?: number;
    };

    const items = body.items ?? [];
    const paymentMethod = body.paymentMethod;
    const rawAmountPaid = Number(body.amountPaid ?? 0);
    const amountPaid = Math.round(rawAmountPaid);

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang belanja kosong." },
        { status: 400 }
      );
    }

    if (paymentMethod !== "Tunai" && paymentMethod !== "QRIS") {
      return NextResponse.json(
        { error: "Metode pembayaran tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rawAmountPaid) || amountPaid < 0) {
      return NextResponse.json(
        { error: "Nominal pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const normalizedItems = items.map((it) => ({
      fruitId: typeof it.fruitId === "string" ? it.fruitId.trim() : "",
      quantity: roundQuantity(Number(it.quantity)),
    }));

    if (
      normalizedItems.some(
        (it) => !it.fruitId || !Number.isFinite(it.quantity) || it.quantity <= 0
      )
    ) {
      return NextResponse.json(
        { error: "Jumlah item belanja harus lebih dari 0." },
        { status: 400 }
      );
    }

    const { data: trxId, error } = await auth.supabase.rpc(
      "create_pos_transaction",
      {
        p_items: normalizedItems,
        p_payment_method: paymentMethod,
        p_amount_paid: amountPaid,
      }
    );

    if (error || !trxId) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal memproses transaksi penjualan." },
        { status: 400 }
      );
    }

    const [trxRes, fruitsRes] = await Promise.all([
      auth.supabase
        .from("transactions")
        .select("*, transaction_items(*)")
        .eq("id", trxId as string)
        .single(),
      auth.supabase
        .from("fruits")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (trxRes.error || !trxRes.data) {
      return NextResponse.json(
        { error: "Gagal mengambil detail struk." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        transaction: mapDbTransaction(trxRes.data as DbTransactionRow),
        fruits: ((fruitsRes.data ?? []) as DbFruitRow[]).map(mapDbFruit),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Payload transaksi tidak valid." },
      { status: 400 }
    );
  }
}
