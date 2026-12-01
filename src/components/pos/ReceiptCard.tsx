"use client";

import React from "react";
import type { StoreSettings, Transaction } from "@/types";
import { formatQuantity, formatRupiah } from "@/lib/format";

export function ReceiptCard({
  transaction,
  settings,
}: {
  transaction: Transaction;
  settings: StoreSettings;
}) {
  return (
    <div className="print-receipt mx-auto w-full max-w-[380px] rounded-2xl border border-[#E5EBE7] bg-white p-7 shadow-xs">
      {/* Header Toko */}
      <div className="text-center">
        <h2 className="text-xl font-bold tracking-tight text-[#14613B]">
          {settings.storeName}
        </h2>
        <p className="mt-0.5 text-xs font-semibold text-[#1E2E25]">
          {settings.storeSubtitle}
        </p>
        {settings.address && (
          <p className="mt-1 text-xs text-[#73847A]">{settings.address}</p>
        )}
        {settings.phone && (
          <p className="text-xs text-[#73847A]">Telp. {settings.phone}</p>
        )}
      </div>

      <div className="my-5 border-t border-dashed border-[#DCE4DF]" />

      {/* Metadata Transaksi */}
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#73847A]">No. transaksi</span>
          <span className="font-semibold text-[#14221A] tabular-nums">
            {transaction.code}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#73847A]">Tanggal</span>
          <span className="font-medium text-[#14221A]">
            {transaction.fullDate}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#73847A]">Waktu</span>
          <span className="font-medium text-[#14221A] tabular-nums">
            {transaction.time} WIB
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#73847A]">Kasir</span>
          <span className="font-medium text-[#14221A]">
            {transaction.cashier}
          </span>
        </div>
      </div>

      <div className="my-5 border-t border-dashed border-[#DCE4DF]" />

      {/* Itemized List */}
      <div className="space-y-3.5 text-xs">
        {transaction.items.map((item, idx) => (
          <div
            key={`${item.fruitId}-${idx}`}
            className="flex items-end justify-between gap-2"
          >
            <div>
              <div className="font-semibold text-[#14221A]">{item.name}</div>
              <div className="mt-0.5 text-[#73847A] tabular-nums">
                {formatQuantity(item.quantity)} {item.unit} ×{" "}
                {formatRupiah(item.price, false)}
              </div>
            </div>
            <div className="font-semibold text-[#14221A] tabular-nums">
              {formatRupiah(item.subtotal, false)}
            </div>
          </div>
        ))}
      </div>

      <div className="my-5 border-t border-[#EBF0ED]" />

      {/* Subtotal & Total */}
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#73847A]">Subtotal</span>
          <span className="font-medium text-[#14221A] tabular-nums">
            {formatRupiah(transaction.subtotal, false)}
          </span>
        </div>
        <div className="flex items-center justify-between text-base">
          <span className="font-semibold text-[#5A6B61]">Total</span>
          <span className="font-bold text-[#14221A] tabular-nums">
            {formatRupiah(transaction.total, false)}
          </span>
        </div>
      </div>

      <div className="my-5 border-t border-[#EBF0ED]" />

      {/* Payment Breakdown (Tunai vs QRIS — Prototype Pages 9 & 15) */}
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#73847A]">Metode Pembayaran</span>
          <span className="font-semibold text-[#14221A]">
            {transaction.paymentMethod}
          </span>
        </div>
        {transaction.paymentMethod === "Tunai" ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[#73847A]">Uang diterima</span>
              <span className="font-medium text-[#14221A] tabular-nums">
                {formatRupiah(transaction.amountPaid, false)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#14221A]">Kembalian</span>
              <span className="font-semibold text-[#14613B] tabular-nums">
                {formatRupiah(transaction.change, false)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[#73847A]">Dibayar via QRIS</span>
              <span className="font-medium text-[#14221A] tabular-nums">
                {formatRupiah(transaction.amountPaid, false)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#14221A]">Sisa tagihan</span>
              <span className="font-semibold text-[#14613B] tabular-nums">
                Rp0
              </span>
            </div>
          </>
        )}
      </div>

      <div className="mt-7 whitespace-pre-line text-center text-[11px] leading-relaxed text-[#7A8B81]">
        {settings.receiptFooter ||
          "Terima kasih telah berbelanja di SEGARIA!"}
      </div>
    </div>
  );
}
