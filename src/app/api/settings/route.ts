import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapDbSettings, requireAdmin } from "@/lib/server/mappers";
import { INITIAL_SETTINGS } from "@/lib/mock-data";
import { roundQuantity } from "@/lib/format";
import type { StoreSettings } from "@/types";

export async function GET() {
  try {
    const supabase = await createClient();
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
    const { data, error } = await auth.supabase
      .from("store_settings")
      .update({
        store_name: next.storeName,
        store_subtitle: next.storeSubtitle,
        address: next.address,
        phone: next.phone,
        receipt_footer: next.receiptFooter,
        default_min_stock: roundQuantity(Math.max(0, next.defaultMinStock)),
        low_stock_alert_enabled: Boolean(next.lowStockAlertEnabled),
        enable_cash: Boolean(next.enableCash),
        enable_qris: Boolean(next.enableQris),
        qris_merchant_name: next.qrisMerchantName,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal memperbarui pengaturan toko." },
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
