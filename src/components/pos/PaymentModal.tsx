'use client';

import {
  CheckCircleIcon,
  CloseIcon,
  PrinterIcon,
  QrisIcon,
} from '@/components/icons';
import {
  STORE_BRAND,
  formatIdr,
  formatWeight,
  type CompletedTransaction,
} from '@/lib/pos-data';

interface PaymentModalProps {
  transaction: CompletedTransaction | null;
  qrisConfirmed: boolean;
  onConfirmQris: () => void;
  onCloseOnly: () => void;
  onFinishNewTransaction: () => void;
}

/**
 * Payment confirmation & receipt preview modal for Cash and QRIS transactions.
 */
export function PaymentModal({
  transaction,
  qrisConfirmed,
  onConfirmQris,
  onCloseOnly,
  onFinishNewTransaction,
}: PaymentModalProps) {
  if (!transaction) return null;

  const awaitingQris =
    transaction.paymentMethod === 'QRIS' && !qrisConfirmed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#EAECEB] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECF6EE] text-[#306841]">
              {awaitingQris ? (
                <QrisIcon className="h-5 w-5" />
              ) : (
                <CheckCircleIcon className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="payment-modal-title"
                className="text-[17px] font-bold text-[#1E2420]"
              >
                {awaitingQris ? 'Pembayaran QRIS' : 'Transaksi Berhasil'}
              </h2>
              <p className="text-[12px] text-[#7A807C]">
                No. Transaksi {transaction.transactionNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={awaitingQris ? onCloseOnly : onFinishNewTransaction}
            aria-label="Tutup modal"
            className="cursor-pointer rounded-lg p-1.5 text-[#8C928E] transition-colors hover:bg-[#F5F6F5] hover:text-[#1E2420]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {awaitingQris ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#EAECEB] bg-[#FAFAFA] p-5 text-center">
              <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-xl border border-[#E6E8E6] bg-white p-3">
                <QrisIcon className="h-24 w-24 text-[#1E2420]" />
              </div>
              <p className="mt-3 text-[12.5px] text-[#5A605D]">
                Scan kode QRIS untuk menyelesaikan pembayaran sebesar
              </p>
              <p className="mt-1 text-[20px] font-bold text-[#306841] tabular-nums">
                {formatIdr(transaction.total)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onCloseOnly}
                className="cursor-pointer rounded-xl border border-[#E6E8E6] bg-white py-2.5 text-[13px] font-semibold text-[#5A605D] transition-colors hover:bg-[#F8F8F8]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onConfirmQris}
                className="cursor-pointer rounded-xl bg-[#408254] py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#357047]"
              >
                Konfirmasi Lunas
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#EAECEB] bg-[#FAFAFA] p-4 text-[12.5px]">
              <div className="border-b border-dashed border-[#D8DDD9] pb-2.5 text-center">
                <p className="font-bold text-[#1E2420]">
                  {STORE_BRAND.code} — {STORE_BRAND.tagline}
                </p>
                <p className="text-[11.5px] text-[#7A807C]">
                  {transaction.dateLabel} • {transaction.cashierLabel}
                </p>
              </div>

              <div className="my-3 space-y-2">
                {transaction.items.map((item) => (
                  <div
                    key={item.fruitId}
                    className="flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[#1E2420]">{item.name}</p>
                      <p className="text-[11.5px] text-[#7A807C] tabular-nums">
                        {formatWeight(item.quantityKg)} kg ×{' '}
                        {formatIdr(item.pricePerKg)}
                      </p>
                    </div>
                    <span className="font-semibold text-[#1E2420] tabular-nums">
                      {formatIdr(Math.round(item.quantityKg * item.pricePerKg))}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 border-t border-dashed border-[#D8DDD9] pt-2.5">
                <div className="flex justify-between">
                  <span className="text-[#6B716D]">Metode Pembayaran</span>
                  <span className="font-semibold text-[#1E2420]">
                    {transaction.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#1E2420]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatIdr(transaction.total)}
                  </span>
                </div>
                {transaction.paymentMethod === 'Tunai' && (
                  <>
                    <div className="flex justify-between text-[#6B716D]">
                      <span>Uang Pelanggan</span>
                      <span className="tabular-nums">
                        {formatIdr(transaction.customerCash)}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-[#306841]">
                      <span>Kembalian</span>
                      <span className="tabular-nums">
                        {formatIdr(transaction.change)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E6E8E6] bg-white py-2.5 text-[13px] font-semibold text-[#1E2420] transition-colors hover:bg-[#F8F8F8]"
              >
                <PrinterIcon className="h-4 w-4" />
                <span>Cetak Struk</span>
              </button>
              <button
                type="button"
                onClick={onFinishNewTransaction}
                className="cursor-pointer rounded-xl bg-[#408254] py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#357047]"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
