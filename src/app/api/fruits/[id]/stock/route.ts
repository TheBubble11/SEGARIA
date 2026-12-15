import { NextResponse } from "next/server";
import {
  mapDbFruit,
  requireActiveStaff,
  type DbFruitRow,
} from "@/lib/server/mappers";
import { roundQuantity } from "@/lib/format";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = (await request.json()) as {
      mode?: "add" | "subtract" | "set";
      amount?: number;
    };

    const mode = body.mode;
    if (!mode || !["add", "subtract", "set"].includes(mode)) {
      return NextResponse.json(
        { error: "Mode perubahan stok tidak valid." },
        { status: 400 }
      );
    }

    if (body.amount === undefined || body.amount === null) {
      return NextResponse.json(
        { error: "Jumlah perubahan stok wajib diisi." },
        { status: 400 }
      );
    }

    const rawAmount = Number(body.amount);
    if (!Number.isFinite(rawAmount) || rawAmount < 0) {
      return NextResponse.json(
        { error: "Jumlah stok tidak valid atau bernilai negatif." },
        { status: 400 }
      );
    }

    const normalizedAmount = roundQuantity(rawAmount);
    if ((mode === "add" || mode === "subtract") && normalizedAmount <= 0) {
      return NextResponse.json(
        { error: "Jumlah perubahan stok harus lebih dari 0." },
        { status: 400 }
      );
    }

    const { data: currentRow, error: fetchError } = await auth.supabase
      .from("fruits")
      .select("stock")
      .eq("id", id)
      .single();

    if (fetchError || !currentRow) {
      return NextResponse.json(
        { error: "Data buah tidak ditemukan." },
        { status: 404 }
      );
    }

    const currentStock = roundQuantity(Number(currentRow.stock));
    if (mode === "subtract" && normalizedAmount > currentStock) {
      return NextResponse.json(
        { error: "Jumlah pengurangan melebihi stok saat ini." },
        { status: 400 }
      );
    }

    let nextStock = currentStock;
    if (mode === "add") nextStock = currentStock + normalizedAmount;
    if (mode === "subtract") nextStock = currentStock - normalizedAmount;
    if (mode === "set") nextStock = normalizedAmount;
    nextStock = roundQuantity(Math.max(0, nextStock));

    const { data, error } = await auth.supabase
      .from("fruits")
      .update({
        stock: nextStock,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal menyimpan stok terbaru." },
        { status: 500 }
      );
    }

    return NextResponse.json({ fruit: mapDbFruit(data as DbFruitRow) });
  } catch {
    return NextResponse.json(
      { error: "Payload pembaruan stok tidak valid." },
      { status: 400 }
    );
  }
}
