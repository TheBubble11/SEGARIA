'use client';

import {
  CashIcon,
  ChevronDownIcon,
  MinusIcon,
  PlusIcon,
  QrisIcon,
  ShieldCheckIcon,
  TrashIcon,
} from '@/components/icons';
import {
  formatIdr,
  formatWeight,
  type CartItem,
  type FruitProduct,
  type PaymentMethod,
} from '@/lib/pos-data';
import { cn } from '@/lib/utils';

interface CartPanelProps {
  items: CartItem[];
  fruitsById: Record<string, FruitProduct>;
  transactionNumber: string;
  customerCash: number;
  onCustomerCashChange: (amount: number) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onStepItem: (fruitId: string, deltaKg: number) => void;
  onClearCart: () => void;
  onPay: () => void;
}

/**
 * Interactive cart, weight stepper, cash/change calculation, and payment panel.
 */
export function CartPanel({
  items,
  fruitsById,
  transactionNumber,
  customerCash,
  onCustomerCashChange,
  paymentMethod,
  onPaymentMethodChange,
  onStepItem,
  onClearCart,
  onPay,
}: CartPanelProps) {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.round(item.quantityKg * item.pricePerKg),
    0,
  );
  const total = subtotal;

  const isCash = paymentMethod === 'Tunai';
  const cashDifference = isCash ? customerCash - total : 0;
  const isCashInsufficient = isCash && items.length > 0 && cashDifference < 0;
  const canPay = items.length > 0 && (!isCash || cashDifference >= 0);

  const handleCashInputChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '');
    onCustomerCashChange(digitsOnly ? Number(digitsOnly) : 0);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-[#EAECEB] bg-white lg:w-[364px] lg:border-t-0 lg:border-l xl:w-[388px]">
      <div className="flex flex-1 flex-col justify-between px-5 py-5 sm:px-6">
        <div>
          {/* Cart Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-[19px] font-bold tracking-tight text-[#1E2420]">
                Keranjang
              </h2>
              <span className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-[#ECF6EE] px-1.5 text-[11.5px] font-bold text-[#306841] tabular-nums">
                {items.length}
              </span>
            </div>

            <button
              type="button"
              onClick={onClearCart}
              disabled={items.length === 0}
              aria-label="Kosongkan keranjang"
              title="Kosongkan keranjang"
              className={cn(
                'rounded-lg p-1.5 transition-colors',
                items.length === 0
                  ? 'cursor-not-allowed text-[#D35B5B]/40'
                  : 'cursor-pointer text-[#D35B5B] hover:bg-[#FDF2F2]',
              )}
            >
              <TrashIcon className="h-[17px] w-[17px]" />
            </button>
          </div>

          <p className="mt-1 text-[11.5px] text-[#8C928E]">
            No. Transaksi {transactionNumber}
          </p>

          {/* Cart Item Rows */}
          {items.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#E6E8E6] bg-[#FAFAFA] px-4 py-8 text-center">
              <p className="text-[13px] font-medium text-[#5A605D]">
                Keranjang masih kosong
              </p>
              <p className="mt-1 text-[11.5px] text-[#8C928E]">
                Klik tombol + Tambah pada daftar buah untuk memulai transaksi.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#F1F2F1]">
              {items.map((item) => {
                const maxStock = fruitsById[item.fruitId]?.stock ?? item.quantityKg;
                const lineTotal = Math.round(item.quantityKg * item.pricePerKg);
                const formattedWeight = formatWeight(item.quantityKg);

                return (
                  <div key={item.fruitId} className="py-3.5 first:pt-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[14px] font-bold text-[#1E2420]">
                        {item.name}
                      </span>
                      <span className="text-[13px] font-semibold text-[#1E2420] tabular-nums">
                        {formatIdr(item.pricePerKg)}/kg
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[12.5px] text-[#8C928E] tabular-nums">
                        {formattedWeight} kg
                      </span>

                      <div className="inline-flex items-center rounded-lg border border-[#E6E8E6] bg-white">
                        <button
                          type="button"
                          onClick={() => onStepItem(item.fruitId, -0.1)}
                          aria-label={`Kurangi berat ${item.name}`}
                          className="cursor-pointer rounded-l-lg px-2.5 py-1.5 text-[#7A807C] transition-colors hover:bg-[#F5F6F5] hover:text-[#1E2420]"
                        >
                          <MinusIcon className="h-3 w-3" />
                        </button>
                        <span className="min-w-[30px] text-center text-[12.5px] font-semibold text-[#1E2420] tabular-nums">
                          {formattedWeight}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantityKg >= maxStock}
                          onClick={() => onStepItem(item.fruitId, 0.1)}
                          aria-label={`Tambah berat ${item.name}`}
                          className={cn(
                            'rounded-r-lg px-2.5 py-1.5 transition-colors',
                            item.quantityKg >= maxStock
                              ? 'cursor-not-allowed text-[#C5CBC7]'
                              : 'cursor-pointer text-[#3D7D50] hover:bg-[#ECF6EE]',
                          )}
                        >
                          <PlusIcon className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 text-[13px] font-bold text-[#1E2420] tabular-nums">
                      Total: {formatIdr(lineTotal)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment Summary & Actions */}
        <div className="mt-4 space-y-3 border-t border-[#F1F2F1] pt-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#8C928E]">Subtotal</span>
              <span className="font-semibold text-[#1E2420] tabular-nums">
                {formatIdr(subtotal)}
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-[16px] font-medium text-[#6B716D]">
                Total
              </span>
              <span className="text-[21px] font-bold tracking-tight text-[#1E2420] tabular-nums">
                {formatIdr(total)}
              </span>
            </div>
          </div>

          {/* Uang pelanggan */}
          <div>
            <label
              htmlFor="customer-cash-input"
              className="mb-1.5 block text-[12px] font-medium text-[#6B716D]"
            >
              Uang pelanggan
            </label>
            <input
              id="customer-cash-input"
              type="text"
              inputMode="numeric"
              disabled={!isCash}
              value={
                isCash
                  ? customerCash > 0
                    ? formatIdr(customerCash)
                    : ''
                  : formatIdr(total)
              }
              onChange={(e) => handleCashInputChange(e.target.value)}
              placeholder="Rp0"
              className={cn(
                'w-full rounded-xl border border-[#E6E8E6] bg-white px-3.5 py-2.5 text-[13.5px] font-medium text-[#1E2420] tabular-nums transition-colors focus:border-[#408254] focus:outline-none',
                !isCash && 'cursor-not-allowed bg-[#F8F8F8] text-[#7A807C]',
              )}
            />
          </div>

          {/* Kembalian */}
          <div
            className={cn(
              'flex items-center justify-between rounded-xl px-4 py-3',
              isCashInsufficient ? 'bg-[#FDF2F2]' : 'bg-[#ECF6EE]',
            )}
          >
            <span
              className={cn(
                'text-[14px] font-medium',
                isCashInsufficient ? 'text-[#A64040]' : 'text-[#5A7562]',
              )}
            >
              {isCashInsufficient ? 'Uang kurang' : 'Kembalian'}
            </span>
            <span
              className={cn(
                'text-[17px] font-bold tabular-nums',
                isCashInsufficient ? 'text-[#C94B4B]' : 'text-[#306841]',
              )}
            >
              {isCashInsufficient
                ? formatIdr(Math.abs(cashDifference))
                : formatIdr(items.length > 0 ? Math.max(0, cashDifference) : 0)}
            </span>
          </div>

          {/* Metode pembayaran */}
          <div className="space-y-2.5">
            <label
              htmlFor="payment-method-select"
              className="block text-[12px] font-medium text-[#6B716D]"
            >
              Metode pembayaran
            </label>

            <div className="relative">
              <select
                id="payment-method-select"
                value={paymentMethod}
                onChange={(e) =>
                  onPaymentMethodChange(e.target.value as PaymentMethod)
                }
                className="w-full cursor-pointer appearance-none rounded-xl border border-[#E6E8E6] bg-white px-3.5 py-2.5 pr-9 text-[13.5px] font-medium text-[#1E2420] transition-colors focus:border-[#408254] focus:outline-none"
              >
                <option value="Tunai">Tunai</option>
                <option value="QRIS">QRIS</option>
              </select>
              <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#8C928E]" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onPaymentMethodChange('QRIS')}
                aria-pressed={paymentMethod === 'QRIS'}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-[12.5px] transition-colors',
                  paymentMethod === 'QRIS'
                    ? 'border-[#408254] bg-[#ECF6EE] font-semibold text-[#306841]'
                    : 'border-[#E6E8E6] bg-white font-medium text-[#5A605D] hover:border-[#C9D3CC]',
                )}
              >
                <QrisIcon className="h-4 w-4" />
                <span>QRIS</span>
              </button>

              <button
                type="button"
                onClick={() => onPaymentMethodChange('Tunai')}
                aria-pressed={paymentMethod === 'Tunai'}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-[12.5px] transition-colors',
                  paymentMethod === 'Tunai'
                    ? 'border-[#408254] bg-[#ECF6EE] font-semibold text-[#306841]'
                    : 'border-[#E6E8E6] bg-white font-medium text-[#5A605D] hover:border-[#C9D3CC]',
                )}
              >
                <CashIcon className="h-4 w-4" />
                <span>Tunai</span>
              </button>
            </div>
          </div>

          {/* BAYAR */}
          <button
            type="button"
            disabled={!canPay}
            onClick={onPay}
            className={cn(
              'w-full rounded-xl py-3 text-center text-[13.5px] font-bold tracking-wide text-white uppercase transition-colors',
              canPay
                ? 'cursor-pointer bg-[#408254] hover:bg-[#367047] active:bg-[#2F633E]'
                : 'cursor-not-allowed bg-[#A4BEB0]',
            )}
          >
            BAYAR
          </button>

          {/* Footer Note */}
          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#8C928E]">
            <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" />
            <span>
              {isCash ? 'Pembayaran tunai' : 'Pembayaran non-tunai QRIS'}
            </span>
          </p>
        </div>
      </div>
    </aside>
  );
}
