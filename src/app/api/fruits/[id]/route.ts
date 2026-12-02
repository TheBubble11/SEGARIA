import { NextResponse } from "next/server";
import {
  mapDbFruit,
  requireActiveStaff,
  uploadFruitImageIfBase64,
  type DbFruitRow,
} from "@/lib/server/mappers";
import { roundQuantity } from "@/lib/format";
import type { FruitCategory, FruitUnit } from "@/types";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = (await request.json()) as {
      name?: string;
      category?: FruitCategory;
      price?: number;
      unit?: FruitUnit;
      stock?: number;
      minStock?: number;
      image?: string;
    };

    const name = (body.name ?? "").trim();
    const price = Math.round(Number(body.price));
    if (!name || !body.category || !body.unit || Number.isNaN(price) || price <= 0) {
      return NextResponse.json(
        { error: "Data buah belum lengkap atau harga tidak valid." },
        { status: 400 }
      );
    }

    const imageUrl = await uploadFruitImageIfBase64(auth.supabase, body.image);

    const { data, error } = await auth.supabase
      .from("fruits")
      .update({
        name,
        category: body.category,
        price,
        unit: body.unit,
        stock: roundQuantity(Math.max(0, Number(body.stock ?? 0))),
        min_stock: roundQuantity(Math.max(0, Number(body.minStock ?? 5))),
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal memperbarui data buah." },
        { status: 500 }
      );
    }

    return NextResponse.json({ fruit: mapDbFruit(data as DbFruitRow) });
  } catch {
    return NextResponse.json(
      { error: "Payload pembaruan buah tidak valid." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  const { error } = await auth.supabase.from("fruits").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
