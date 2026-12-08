'use client';

import { useMemo, useState } from 'react';
import { CartPanel } from '@/components/pos/CartPanel';
import { PaymentModal } from '@/components/pos/PaymentModal';
import { ProductCatalog } from '@/components/pos/ProductCatalog';
import { Sidebar } from '@/components/pos/Sidebar';
import {
  INITIAL_CART_ITEMS,
  INITIAL_CUSTOMER_CASH,
  INITIAL_FRUITS,
  INITIAL_TRANSACTION_SEQUENCE,
  POS_HEADER,
  formatTransactionNumber,
  roundTenths,
  type CartItem,
  type CompletedTransaction,
  type FruitCategory,
  type FruitProduct,
  type NavMenuKey,
  type PaymentMethod,
  type PosNavItem,
} from '@/lib/pos-data';

/**
 * Interactive PTB POS frontend interface matching the reference design.
 */
export function PosPage() {
  const [fruits, setFruits] = useState<FruitProduct[]>(INITIAL_FRUITS);
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<FruitCategory>('Semua');
  const [showAllFruits, setShowAllFruits] = useState(false);

  const [customerCash, setCustomerCash] = useState(INITIAL_CUSTOMER_CASH);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tunai');
  const [transactionSeq, setTransactionSeq] = useState(
    INITIAL_TRANSACTION_SEQUENCE,
  );

  const [activeMenu, setActiveMenu] = useState<NavMenuKey>('transaksi');
  const [navNotice, setNavNotice] = useState<string | null>(null);
  const [pendingReceipt, setPendingReceipt] =
    useState<CompletedTransaction | null>(null);
  const [qrisConfirmed, setQrisConfirmed] = useState(false);

  const fruitsById = useMemo(
    () =>
      Object.fromEntries(fruits.map((fruit) => [fruit.id, fruit])) as Record<
        string,
        FruitProduct
      >,
    [fruits],
  );

  const cartQuantities = useMemo(
    () =>
      Object.fromEntries(
        cartItems.map((item) => [item.fruitId, item.quantityKg]),
      ) as Record<string, number>,
    [cartItems],
  );

  const isFiltering =
    selectedCategory !== 'Semua' || searchQuery.trim().length > 0;

  const visibleFruits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return fruits.filter((fruit) => {
      if (!isFiltering && !showAllFruits && !fruit.featured) {
        return false;
      }
      if (selectedCategory !== 'Semua' && fruit.category !== selectedCategory) {
        return false;
      }
      if (query && !fruit.name.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [fruits, isFiltering, searchQuery, selectedCategory, showAllFruits]);

  const handleAddFruit = (fruitId: string) => {
    const fruit = fruitsById[fruitId];
    if (!fruit || fruit.stock <= 0) return;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.fruitId === fruitId);
      if (!existing) {
        const initialQty = roundTenths(Math.min(0.5, fruit.stock));
        return [
          ...prev,
          {
            fruitId: fruit.id,
            name: fruit.name,
            pricePerKg: fruit.pricePerKg,
            quantityKg: initialQty,
          },
        ];
      }

      const nextQty = roundTenths(Math.min(existing.quantityKg + 0.5, fruit.stock));
      if (nextQty === existing.quantityKg) return prev;

      return prev.map((item) =>
        item.fruitId === fruitId ? { ...item, quantityKg: nextQty } : item,
      );
    });
  };

  const handleStepCartItem = (fruitId: string, deltaKg: number) => {
    const maxStock = fruitsById[fruitId]?.stock ?? 0;

    setCartItems((prev) =>
      prev.flatMap((item) => {
        if (item.fruitId !== fruitId) return [item];
        const nextQty = roundTenths(Math.min(item.quantityKg + deltaKg, maxStock));
        if (nextQty <= 0) return [];
        return [{ ...item, quantityKg: nextQty }];
      }),
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handlePay = () => {
    if (cartItems.length === 0) return;

    const subtotal = cartItems.reduce(
      (sum, item) => sum + Math.round(item.quantityKg * item.pricePerKg),
      0,
    );
    const cashPaid = paymentMethod === 'Tunai' ? customerCash : subtotal;
    if (paymentMethod === 'Tunai' && cashPaid < subtotal) return;

    setQrisConfirmed(paymentMethod === 'Tunai');
    setPendingReceipt({
      transactionNumber: formatTransactionNumber(transactionSeq),
      dateLabel: POS_HEADER.dateLabel,
      cashierLabel: POS_HEADER.cashierLabel,
      items: cartItems,
      subtotal,
      total: subtotal,
      paymentMethod,
      customerCash: cashPaid,
      change: Math.max(0, cashPaid - subtotal),
    });
  };

  const handleFinishNewTransaction = () => {
    if (!pendingReceipt) return;

    const soldMap = new Map(
      pendingReceipt.items.map((item) => [item.fruitId, item.quantityKg]),
    );

    setFruits((prev) =>
      prev.map((fruit) => {
        const soldQty = soldMap.get(fruit.id);
        if (!soldQty) return fruit;
        return {
          ...fruit,
          stock: Math.max(0, roundTenths(fruit.stock - soldQty)),
        };
      }),
    );

    setCartItems([]);
    setCustomerCash(0);
    setTransactionSeq((prev) => prev + 1);
    setPendingReceipt(null);
    setQrisConfirmed(false);
  };

  const handleSelectMenu = (item: PosNavItem) => {
    if (item.key === 'transaksi') {
      setActiveMenu('transaksi');
      setNavNotice(null);
      return;
    }

    setNavNotice(
      `Tampilan frontend saat ini difokuskan pada halaman Transaksi Penjualan (menu "${item.label}" bersifat simulasi tanpa backend).`,
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8F8F8] md:flex-row">
      <Sidebar activeMenu={activeMenu} onSelectMenu={handleSelectMenu} />

      <main className="flex min-w-0 flex-1 flex-col lg:flex-row">
        <ProductCatalog
          fruits={visibleFruits}
          totalCatalogCount={fruits.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          showAll={showAllFruits}
          onToggleShowAll={() => setShowAllFruits((prev) => !prev)}
          canToggleShowAll={!isFiltering}
          cartQuantities={cartQuantities}
          onAddFruit={handleAddFruit}
          onResetFilters={() => {
            setSearchQuery('');
            setSelectedCategory('Semua');
          }}
        />

        <CartPanel
          items={cartItems}
          fruitsById={fruitsById}
          transactionNumber={formatTransactionNumber(transactionSeq)}
          customerCash={customerCash}
          onCustomerCashChange={setCustomerCash}
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          onStepItem={handleStepCartItem}
          onClearCart={handleClearCart}
          onPay={handlePay}
        />
      </main>

      {navNotice && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 flex max-w-sm items-center gap-3 rounded-xl border border-[#D4E3D8] bg-white px-4 py-3 text-[12.5px] text-[#1E2420] shadow-lg"
        >
          <span>{navNotice}</span>
          <button
            type="button"
            onClick={() => setNavNotice(null)}
            className="shrink-0 cursor-pointer font-semibold text-[#306841] hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      <PaymentModal
        transaction={pendingReceipt}
        qrisConfirmed={qrisConfirmed}
        onConfirmQris={() => setQrisConfirmed(true)}
        onCloseOnly={() => setPendingReceipt(null)}
        onFinishNewTransaction={handleFinishNewTransaction}
      />
    </div>
  );
}
