import { NextResponse } from "next/server";
import {
  InvalidImageError,
  mapDbFruit,
  parseFruitPayload,
  requireActiveStaff,
  uploadFruitImageIfBase64,
  type DbFruitRow,
} from "@/lib/server/mappers";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = (await request.json()) as Record<string, unknown>;
    const parsed = parseFruitPayload(body);

    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const { name, category, price, unit, stock, minStock, image } = parsed.data;
    const imageUrl = await uploadFruitImageIfBase64(auth.supabase, image);

    const { data, error } = await auth.supabase
      .from("fruits")
      .update({
        name,
        category,
        price,
        unit,
        stock,
        min_stock: minStock,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Gagal memperbarui data buah." },
        { status: 500 }
      );
    }

    return NextResponse.json({ fruit: mapDbFruit(data as DbFruitRow) });
  } catch (err) {
    if (err instanceof InvalidImageError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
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
    return NextResponse.json(
      { error: "Gagal menghapus data buah." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
