import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  mapDbSettings,
  requireActiveStaff,
  requireAdmin,
} from "@/lib/server/mappers";
import { INITIAL_SETTINGS } from "@/lib/mock-data";
import { roundQuantity } from "@/lib/format";
import type { StoreSettings } from "@/types";

export async function GET() {
  try {
    const auth = await requireActiveStaff();
    const supabase = auth.supabase ?? (await createClient());

    if (auth.errorResponse) {
      const { data } = await supabase
        .from("store_settings")
        .select("store_name, store_subtitle")
        .eq("id", 1)
        .maybeSingle();

      return NextResponse.json({
        settings: {
          ...INITIAL_SETTINGS,
          storeName: String(data?.store_name ?? INITIAL_SETTINGS.storeName),
          storeSubtitle: String(
            data?.store_subtitle ?? INITIAL_SETTINGS.storeSubtitle
          ),
          address: "",
          phone: "",
          qrisMerchantName: "",
        },
      });
    }

    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ settings: INITIAL_SETTINGS });
    }

    return NextResponse.json({
      settings: mapDbSettings(data as Record<string, unknown>),
    });
  } catch {
    return NextResponse.json({ settings: INITIAL_SETTINGS });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const next = (await request.json()) as StoreSettings;
    const storeName = (next.storeName ?? "").trim();
    if (!storeName) {
      return NextResponse.json(
        { error: "Nama toko wajib diisi." },
        { status: 400 }
      );
    }

    const enableCash = Boolean(next.enableCash);
    const enableQris = Boolean(next.enableQris);
    if (!enableCash && !enableQris) {
      return NextResponse.json(
        { error: "Minimal satu metode pembayaran harus aktif." },
        { status: 400 }
      );
    }

    const rawMinStock = Number(next.defaultMinStock ?? 5);
    if (!Number.isFinite(rawMinStock) || rawMinStock < 0) {
      return NextResponse.json(
        { error: "Batas minimum stok tidak valid." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("store_settings")
      .update({
        store_name: storeName,
        store_subtitle: (next.storeSubtitle ?? "").trim(),
        address: (next.address ?? "").trim(),
        phone: (next.phone ?? "").trim(),
        receipt_footer: (next.receiptFooter ?? "").trim(),
        default_min_stock: roundQuantity(rawMinStock),
        low_stock_alert_enabled: Boolean(next.lowStockAlertEnabled),
        enable_cash: enableCash,
        enable_qris: enableQris,
        qris_merchant_name: (next.qrisMerchantName ?? "").trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Gagal memperbarui pengaturan toko." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      settings: mapDbSettings(data as Record<string, unknown>),
    });
  } catch {
    return NextResponse.json(
      { error: "Data pengaturan tidak valid." },
      { status: 400 }
    );
  }
}
