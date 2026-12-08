'use client';

import Image from 'next/image';
import { CloseIcon, SearchIcon, UserOutlineIcon } from '@/components/icons';
import {
  CATEGORY_OPTIONS,
  POS_HEADER,
  formatIdr,
  formatWeight,
  type FruitCategory,
  type FruitProduct,
} from '@/lib/pos-data';
import { cn } from '@/lib/utils';

interface ProductCatalogProps {
  fruits: FruitProduct[];
  totalCatalogCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: FruitCategory;
  onSelectCategory: (category: FruitCategory) => void;
  showAll: boolean;
  onToggleShowAll: () => void;
  canToggleShowAll: boolean;
  cartQuantities: Record<string, number>;
  onAddFruit: (fruitId: string) => void;
  onResetFilters: () => void;
}

/**
 * Interactive fruit catalog with search, category pills, and stock-aware add actions.
 */
export function ProductCatalog({
  fruits,
  totalCatalogCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  showAll,
  onToggleShowAll,
  canToggleShowAll,
  cartQuantities,
  onAddFruit,
  onResetFilters,
}: ProductCatalogProps) {
  return (
    <section className="min-w-0 flex-1 bg-[#F8F8F8] px-5 py-5 sm:px-6">
      {/* Header */}
      <header className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#1E2420]">
            {POS_HEADER.title}
          </h1>
          <p className="mt-0.5 text-[12px] text-[#7A807C]">
            {POS_HEADER.dateLabel}
          </p>
        </div>

        <div className="flex items-center gap-1.5 pb-0.5 text-[12px] font-medium text-[#3B7B50]">
          <UserOutlineIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{POS_HEADER.cashierLabel}</span>
        </div>
      </header>

      {/* Search Input */}
      <div className="relative mb-3.5">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9AA09C]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={POS_HEADER.searchPlaceholder}
          aria-label={POS_HEADER.searchPlaceholder}
          className="w-full rounded-xl border border-[#E6E8E6] bg-white py-2.5 pr-9 pl-10 text-[13px] text-[#1E2420] shadow-[0_1px_2px_rgba(0,0,0,0.02)] placeholder:text-[#8C928E] focus:border-[#408254] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#8C928E] hover:bg-[#F2F4F3] hover:text-[#1E2420]"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div
        className="mb-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter kategori buah"
      >
        {CATEGORY_OPTIONS.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              aria-pressed={active}
              className={cn(
                'cursor-pointer rounded-lg px-3.5 py-2 text-[12px] font-medium leading-none transition-colors',
                active
                  ? 'bg-[#3F8352] text-white'
                  : 'border border-[#E6E8E6] bg-white text-[#5A605D] hover:border-[#C9D3CC] hover:text-[#1E2420]',
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* 3x2 Fruit Cards Grid */}
      {fruits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D8DDD9] bg-white px-6 py-12 text-center">
          <p className="text-[14px] font-semibold text-[#1E2420]">
            Buah tidak ditemukan
          </p>
          <p className="mt-1 text-[12.5px] text-[#7A807C]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 cursor-pointer rounded-lg bg-[#ECF6EE] px-4 py-1.5 text-[12px] font-semibold text-[#306841] transition-colors hover:bg-[#DCF0E2]"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {fruits.map((fruit) => {
            const outOfStock = fruit.stock <= 0;
            const inCartQty = cartQuantities[fruit.id] ?? 0;
            const maxReached = !outOfStock && inCartQty >= fruit.stock;
            const stockLabel = `Stok ${formatWeight(fruit.stock)} ${fruit.stockUnit}`;

            return (
              <article
                key={fruit.id}
                className="flex flex-col rounded-xl border border-[#EAECEB] bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.025)]"
              >
                <div className="relative mb-2.5 aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#DEDAD5]">
                  <Image
                    src={fruit.image}
                    alt={fruit.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 220px"
                    className="object-cover"
                    priority={fruit.featured}
                    unoptimized={
                      fruit.image.startsWith('/images/pos/') ||
                      fruit.image.endsWith('.svg')
                    }
                  />
                </div>

                <div className="flex-1 px-0.5">
                  <h2 className="text-[14px] font-bold text-[#1E2420]">
                    {fruit.name}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] font-semibold text-[#3D7D50] tabular-nums">
                    {formatIdr(fruit.pricePerKg)}/kg
                  </p>
                  <p
                    className={cn(
                      'mt-0.5 text-[11px]',
                      outOfStock
                        ? 'font-medium text-[#C94B4B]'
                        : 'text-[#7A807C]',
                    )}
                  >
                    {stockLabel}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={outOfStock || maxReached}
                  onClick={() => onAddFruit(fruit.id)}
                  className={cn(
                    'mt-2.5 flex h-9 w-full items-center justify-center rounded-lg text-center text-[12px] font-semibold transition-colors',
                    outOfStock || maxReached
                      ? 'cursor-not-allowed bg-[#E8EAE7] text-[#797F7B]'
                      : 'cursor-pointer bg-[#EEF5EE] text-[#306843] hover:bg-[#DFEFE2] active:bg-[#D0E8D5]',
                  )}
                >
                  {outOfStock
                    ? 'Stok habis'
                    : maxReached
                      ? 'Stok maks'
                      : '+ Tambah'}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Footer Info */}
      <div className="mt-4 flex items-center justify-between text-[11.5px]">
        <p className="text-[#7A807C]">
          Menampilkan {fruits.length} dari {totalCatalogCount} buah
        </p>

        {canToggleShowAll && (
          <button
            type="button"
            onClick={onToggleShowAll}
            className="cursor-pointer font-semibold text-[#3D7D50] transition-colors hover:text-[#2D5E3C]"
          >
            {showAll ? '← Tampilkan ringkas' : 'Lihat lainnya →'}
          </button>
        )}
      </div>
    </section>
  );
}
