import { NextResponse } from "next/server";
import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getInitials, roundQuantity } from "@/lib/format";
import type {
  Fruit,
  FruitCategory,
  FruitUnit,
  PaymentMethod,
  StaffUser,
  StoreSettings,
  Transaction,
  TransactionItem,
  TransactionStatus,
} from "@/types";

export interface DbFruitRow {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  stock: number | string;
  min_stock: number | string;
  image_url: string | null;
  updated_at: string;
}

export interface DbTransactionItemRow {
  fruit_id: string | null;
  name: string;
  unit: string;
  price: number;
  quantity: number | string;
  subtotal: number;
}

export interface DbTransactionRow {
  id: string;
  code: string;
  cashier_name: string;
  total_items: number;
  subtotal: number;
  total: number;
  payment_method: string;
  amount_paid: number;
  change: number;
  status: string;
  created_at: string;
  transaction_items?: DbTransactionItemRow[];
}

export interface DbProfileRow {
  id: string;
  name: string;
  username: string;
  role: string;
  status: string;
  last_login: string | null;
}

export function formatIsoTimestamp(iso: string) {
  const dt = new Date(iso);
  const shortDate = dt.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const fullDate = dt.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  return {
    shortDate,
    fullDate,
    time: `${hh}.${mm}`,
    updatedLabel: `${shortDate}, ${hh}.${mm}`,
  };
}

export function mapDbProfile(row: DbProfileRow): StaffUser {
  return {
    id: row.id,
    name: row.name,
    initials: getInitials(row.name),
    username: row.username,
    role: row.role === "Admin" ? "Admin" : "Kasir",
    status: row.status === "Aktif" ? "Aktif" : "Nonaktif",
    lastLogin: row.last_login
      ? formatIsoTimestamp(row.last_login).updatedLabel
      : "-",
  };
}

export function mapDbFruit(row: DbFruitRow): Fruit {
  const { updatedLabel } = formatIsoTimestamp(row.updated_at);
  return {
    id: row.id,
    name: row.name,
    category: row.category as FruitCategory,
    price: Number(row.price),
    unit: row.unit as FruitUnit,
    stock: roundQuantity(Number(row.stock)),
    minStock: roundQuantity(Number(row.min_stock)),
    image: row.image_url ?? undefined,
    updatedAt: updatedLabel,
  };
}

export function mapDbTransaction(row: DbTransactionRow): Transaction {
  const { shortDate, fullDate, time } = formatIsoTimestamp(row.created_at);
  const items: TransactionItem[] = (row.transaction_items ?? []).map((it) => ({
    fruitId: it.fruit_id ?? "deleted-fruit",
    name: it.name,
    unit: it.unit as FruitUnit,
    price: Number(it.price),
    quantity: roundQuantity(Number(it.quantity)),
    subtotal: Number(it.subtotal),
  }));

  return {
    id: row.id,
    code: row.code,
    createdAt: row.created_at,
    date: shortDate,
    fullDate,
    time,
    cashier: row.cashier_name,
    items,
    totalItems: Number(row.total_items),
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    paymentMethod: row.payment_method as PaymentMethod,
    amountPaid: Number(row.amount_paid),
    change: Number(row.change),
    status: row.status as TransactionStatus,
  };
}

export function mapDbSettings(data: Record<string, unknown>): StoreSettings {
  return {
    storeName: String(data.store_name ?? "SEGARIA"),
    storeSubtitle: String(data.store_subtitle ?? "Penjualan Toko Buah"),
    address: String(data.address ?? ""),
    phone: String(data.phone ?? ""),
    receiptFooter: String(data.receipt_footer ?? ""),
    defaultMinStock: roundQuantity(Number(data.default_min_stock ?? 5)),
    lowStockAlertEnabled: Boolean(data.low_stock_alert_enabled ?? true),
    enableCash: Boolean(data.enable_cash ?? true),
    enableQris: Boolean(data.enable_qris ?? true),
    qrisMerchantName: String(data.qris_merchant_name ?? ""),
  };
}

export function createAdminClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !secretKey) {
    return null;
  }

  return createSupabaseClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export class InvalidImageError extends Error {}

export async function uploadFruitImageIfBase64(
  supabase: SupabaseClient,
  image: string | undefined
): Promise<string | null> {
  if (!image) return null;
  const trimmed = image.trim();
  if (!trimmed) return null;

  if (!trimmed.startsWith("data:")) {
    if (trimmed.startsWith("https://") || trimmed.startsWith("/images/")) {
      return trimmed;
    }
    throw new InvalidImageError("URL gambar tidak valid.");
  }

  const match = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new InvalidImageError("Format gambar base64 tidak valid.");
  }

  const contentType = match[1].toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(contentType)) {
    throw new InvalidImageError(
      "Tipe gambar harus berupa JPEG, PNG, atau WebP."
    );
  }

  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
    throw new InvalidImageError("Ukuran gambar maksimal 5 MB.");
  }

  const ext = contentType === "image/jpeg" ? "jpg" : contentType.split("/")[1];
  const filePath = `fruit-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}.${ext}`;

  const { error } = await supabase.storage
    .from("fruit-images")
    .upload(filePath, bytes, { contentType, upsert: true });

  if (error) {
    throw new Error("Gagal mengunggah gambar buah.");
  }

  const { data } = supabase.storage.from("fruit-images").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function requireActiveStaff(): Promise<
  | { supabase: SupabaseClient; profile: StaffUser; errorResponse: null }
  | { supabase: null; profile: null; errorResponse: NextResponse }
> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      supabase: null,
      profile: null,
      errorResponse: NextResponse.json(
        { error: "Sesi tidak ditemukan. Silakan login kembali." },
        { status: 401 }
      ),
    };
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, name, username, role, status, last_login")
    .eq("id", user.id)
    .single();

  if (profileError || !profileRow) {
    return {
      supabase: null,
      profile: null,
      errorResponse: NextResponse.json(
        { error: "Profil staf tidak ditemukan." },
        { status: 403 }
      ),
    };
  }

  if (profileRow.status !== "Aktif") {
    return {
      supabase: null,
      profile: null,
      errorResponse: NextResponse.json(
        { error: "Akun staf sedang dinonaktifkan." },
        { status: 403 }
      ),
    };
  }

  return {
    supabase,
    profile: mapDbProfile(profileRow as DbProfileRow),
    errorResponse: null,
  };
}

export async function requireAdmin(): Promise<
  | { supabase: SupabaseClient; profile: StaffUser; errorResponse: null }
  | { supabase: null; profile: null; errorResponse: NextResponse }
> {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth;

  if (auth.profile.role !== "Admin") {
    return {
      supabase: null,
      profile: null,
      errorResponse: NextResponse.json(
        { error: "Akses ditolak. Fitur ini khusus Admin/Pemilik." },
        { status: 403 }
      ),
    };
  }

  return auth;
}

const VALID_FRUIT_CATEGORIES: readonly FruitCategory[] = [
  "Apel",
  "Jeruk",
  "Pisang",
  "Mangga",
  "Lainnya",
];
const VALID_FRUIT_UNITS: readonly FruitUnit[] = ["kg", "sisir", "buah", "pack"];

export function parseFruitPayload(body: {
  name?: unknown;
  category?: unknown;
  price?: unknown;
  unit?: unknown;
  stock?: unknown;
  minStock?: unknown;
  image?: unknown;
}):
  | {
      ok: true;
      data: {
        name: string;
        category: FruitCategory;
        price: number;
        unit: FruitUnit;
        stock: number;
        minStock: number;
        image?: string;
      };
    }
  | { ok: false; error: string } {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = body.category as FruitCategory;
  const unit = body.unit as FruitUnit;
  const rawPrice = Number(body.price);
  const price = Math.round(rawPrice);
  const rawStock = body.stock === undefined ? 0 : Number(body.stock);
  const rawMinStock = body.minStock === undefined ? 5 : Number(body.minStock);

  if (!name) {
    return { ok: false, error: "Nama buah wajib diisi." };
  }
  if (!VALID_FRUIT_CATEGORIES.includes(category)) {
    return { ok: false, error: "Kategori buah tidak valid." };
  }
  if (!VALID_FRUIT_UNITS.includes(unit)) {
    return { ok: false, error: "Satuan buah tidak valid." };
  }
  if (!Number.isFinite(rawPrice) || price <= 0) {
    return { ok: false, error: "Harga buah harus lebih dari 0." };
  }
  if (!Number.isFinite(rawStock) || rawStock < 0) {
    return { ok: false, error: "Stok buah tidak boleh negatif." };
  }
  if (!Number.isFinite(rawMinStock) || rawMinStock < 0) {
    return { ok: false, error: "Minimum stok tidak boleh negatif." };
  }

  return {
    ok: true,
    data: {
      name,
      category,
      price,
      unit,
      stock: roundQuantity(rawStock),
      minStock: roundQuantity(rawMinStock),
      image: typeof body.image === "string" ? body.image : undefined,
    },
  };
}
