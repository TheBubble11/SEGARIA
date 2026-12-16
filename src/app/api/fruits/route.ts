import { NextResponse } from "next/server";
import {
  InvalidImageError,
  mapDbFruit,
  parseFruitPayload,
  requireActiveStaff,
  uploadFruitImageIfBase64,
  type DbFruitRow,
} from "@/lib/server/mappers";

export async function GET() {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  const { data, error } = await auth.supabase
    .from("fruits")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat daftar buah." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    fruits: ((data ?? []) as DbFruitRow[]).map(mapDbFruit),
  });
}

export async function POST(request: Request) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = parseFruitPayload(body);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const { name, category, price, unit, stock, minStock, image } = parsed.data;
    const imageUrl = await uploadFruitImageIfBase64(auth.supabase, image);

    const { data, error } = await auth.supabase
      .from("fruits")
      .insert({
        name,
        category,
        price,
        unit,
        stock,
        min_stock: minStock,
        image_url: imageUrl,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Gagal menambahkan buah." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { fruit: mapDbFruit(data as DbFruitRow) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof InvalidImageError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Payload data buah tidak valid." },
      { status: 400 }
    );
  }
}
