import { NextResponse } from "next/server";
import {
  mapDbFruit,
  requireActiveStaff,
  uploadFruitImageIfBase64,
  type DbFruitRow,
} from "@/lib/server/mappers";
import { roundQuantity } from "@/lib/format";
import type { FruitCategory, FruitUnit } from "@/types";

export async function GET() {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  const { data, error } = await auth.supabase
    .from("fruits")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    fruits: ((data ?? []) as DbFruitRow[]).map(mapDbFruit),
  });
}

export async function POST(request: Request) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  try {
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
      .insert({
        name,
        category: body.category,
        price,
        unit: body.unit,
        stock: roundQuantity(Math.max(0, Number(body.stock ?? 0))),
        min_stock: roundQuantity(Math.max(0, Number(body.minStock ?? 5))),
        image_url: imageUrl,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal menambahkan buah." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { fruit: mapDbFruit(data as DbFruitRow) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Payload data buah tidak valid." },
      { status: 400 }
    );
  }
}
