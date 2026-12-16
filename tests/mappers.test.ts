import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatIsoTimestamp,
  InvalidImageError,
  mapDbFruit,
  mapDbProfile,
  mapDbSettings,
  mapDbTransaction,
  parseFruitPayload,
  uploadFruitImageIfBase64,
} from "@/lib/server/mappers";

describe("server/mappers.ts (Validation & DB Row Mapping)", () => {
  it("parseFruitPayload accepts valid payload and applies defaults for stock & minStock", () => {
    const res = parseFruitPayload({
      name: "  Mangga Harum Manis ",
      category: "Mangga",
      price: 35499.6,
      unit: "kg",
    });

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.data.name, "Mangga Harum Manis");
      assert.equal(res.data.category, "Mangga");
      assert.equal(res.data.price, 35500);
      assert.equal(res.data.unit, "kg");
      assert.equal(res.data.stock, 0);
      assert.equal(res.data.minStock, 5);
    }
  });

  it("parseFruitPayload rejects empty name, invalid category/unit, non-positive price, and negative stock/minStock", () => {
    assert.deepEqual(
      parseFruitPayload({ name: "  ", category: "Apel", price: 10000, unit: "kg" }),
      { ok: false, error: "Nama buah wajib diisi." }
    );
    assert.deepEqual(
      parseFruitPayload({ name: "Durian", category: "Tropis", price: 50000, unit: "buah" }),
      { ok: false, error: "Kategori buah tidak valid." }
    );
    assert.deepEqual(
      parseFruitPayload({ name: "Apel", category: "Apel", price: 30000, unit: "box" }),
      { ok: false, error: "Satuan buah tidak valid." }
    );
    assert.deepEqual(
      parseFruitPayload({ name: "Apel", category: "Apel", price: 0, unit: "kg" }),
      { ok: false, error: "Harga buah harus lebih dari 0." }
    );
    assert.deepEqual(
      parseFruitPayload({ name: "Apel", category: "Apel", price: 30000, unit: "kg", stock: -1 }),
      { ok: false, error: "Stok buah tidak boleh negatif." }
    );
    assert.deepEqual(
      parseFruitPayload({ name: "Apel", category: "Apel", price: 30000, unit: "kg", stock: 10, minStock: -2 }),
      { ok: false, error: "Minimum stok tidak boleh negatif." }
    );
  });

  it("mapDbProfile maps Admin/Kasir roles, status, initials, and null last_login", () => {
    const admin = mapDbProfile({
      id: "u1",
      name: "Budi Santoso",
      username: "budi",
      role: "Admin",
      status: "Aktif",
      last_login: null,
    });
    assert.equal(admin.initials, "BS");
    assert.equal(admin.role, "Admin");
    assert.equal(admin.status, "Aktif");
    assert.equal(admin.lastLogin, "-");

    const kasir = mapDbProfile({
      id: "u2",
      name: "Sari",
      username: "sari",
      role: "Staff",
      status: "Nonaktif",
      last_login: "2026-12-16T03:00:00.000Z",
    });
    assert.equal(kasir.role, "Kasir");
    assert.equal(kasir.status, "Nonaktif");
    assert.notEqual(kasir.lastLogin, "-");
  });

  it("mapDbFruit rounds numeric strings and preserves optional image", () => {
    const fruit = mapDbFruit({
      id: "f1",
      name: "Apel Fuji",
      category: "Apel",
      price: 45000,
      unit: "kg",
      stock: "12.345",
      min_stock: "5",
      image_url: null,
      updated_at: "2026-12-16T03:00:00.000Z",
    });
    assert.equal(fruit.stock, 12.35);
    assert.equal(fruit.minStock, 5);
    assert.equal(fruit.image, undefined);
  });

  it("mapDbTransaction maps transaction header and fallback fruit_id for deleted fruit", () => {
    const trx = mapDbTransaction({
      id: "t1",
      code: "TRX-20261216-001",
      cashier_name: "Kasir Utama",
      total_items: 2,
      subtotal: 55000,
      total: 55000,
      payment_method: "Tunai",
      amount_paid: 100000,
      change: 45000,
      status: "Selesai",
      created_at: "2026-12-16T03:15:00.000Z",
      transaction_items: [
        {
          fruit_id: null,
          name: "Mangga",
          unit: "kg",
          price: 35000,
          quantity: "1.5",
          subtotal: 52500,
        },
      ],
    });

    assert.equal(trx.items[0].fruitId, "deleted-fruit");
    assert.equal(trx.items[0].quantity, 1.5);
    assert.equal(trx.change, 45000);
    assert.match(formatIsoTimestamp("2026-12-16T03:15:00.000Z").time, /^\d{2}\.\d{2}$/);
  });

  it("mapDbSettings applies default fallbacks for missing fields", () => {
    const settings = mapDbSettings({});
    assert.equal(settings.storeName, "SEGARIA");
    assert.equal(settings.defaultMinStock, 5);
    assert.equal(settings.lowStockAlertEnabled, true);
    assert.equal(settings.enableCash, true);
    assert.equal(settings.enableQris, true);
  });

  it("uploadFruitImageIfBase64 validates URLs and rejects disallowed MIME types", async () => {
    const mockSupabase = {} as never;
    assert.equal(await uploadFruitImageIfBase64(mockSupabase, undefined), null);
    assert.equal(await uploadFruitImageIfBase64(mockSupabase, "   "), null);
    assert.equal(
      await uploadFruitImageIfBase64(mockSupabase, "/images/fruits/apel.jpg"),
      "/images/fruits/apel.jpg"
    );
    await assert.rejects(
      () => uploadFruitImageIfBase64(mockSupabase, "http://insecure.local/a.jpg"),
      InvalidImageError
    );
    await assert.rejects(
      () => uploadFruitImageIfBase64(mockSupabase, "data:image/svg+xml;base64,PHN2Zz4="),
      InvalidImageError
    );
  });
});
