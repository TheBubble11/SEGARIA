'use client';

import { LeafIcon } from '@/components/icons';
import {
  BOTTOM_NAV_ITEMS,
  MAIN_NAV_ITEMS,
  STORE_BRAND,
  type NavMenuKey,
  type PosNavItem,
} from '@/lib/pos-data';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeMenu: NavMenuKey;
  onSelectMenu: (item: PosNavItem) => void;
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: PosNavItem;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] leading-none transition-colors',
        active
          ? 'bg-white font-semibold text-[#306841] shadow-xs'
          : 'font-medium text-white/85 hover:bg-white/10 hover:text-white',
      )}
    >
      <Icon
        className={cn(
          'h-[17px] w-[17px] shrink-0',
          active ? 'text-[#306841]' : 'text-white/75',
        )}
      />
      <span>{item.label}</span>
    </button>
  );
}

/**
 * Navigation sidebar matching the PTB POS layout.
 */
export function Sidebar({ activeMenu, onSelectMenu }: SidebarProps) {
  return (
    <aside className="w-full shrink-0 bg-[#306841] text-white md:w-[184px] lg:w-[196px] xl:w-[216px]">
      <div className="flex h-full flex-col justify-between px-3 py-5">
        <div>
          {/* Brand Header */}
          <div className="mb-6 flex items-center gap-2.5 px-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#427959]">
              <LeafIcon className="h-[18px] w-[18px] text-emerald-100" />
            </div>
            <div className="min-w-0">
              <p className="text-[17px] font-bold leading-tight tracking-tight text-white">
                {STORE_BRAND.code}
              </p>
              <p className="whitespace-nowrap text-[10px] leading-tight text-white/75">
                {STORE_BRAND.tagline}
              </p>
            </div>
          </div>

          {/* Main Navigation */}
          <p className="mb-2.5 px-2.5 text-[9.5px] font-semibold tracking-wider text-white/55 uppercase">
            MENU UTAMA
          </p>

          <nav className="space-y-1" aria-label="Menu Utama">
            {MAIN_NAV_ITEMS.map((item) => (
              <NavButton
                key={item.key}
                item={item}
                active={activeMenu === item.key}
                onClick={() => onSelectMenu(item)}
              />
            ))}
          </nav>
        </div>

        {/* Bottom Links & Version */}
        <div className="mt-8 pt-4">
          <div className="mb-3 border-t border-white/15" />

          <div className="space-y-1">
            {BOTTOM_NAV_ITEMS.map((item) => (
              <NavButton
                key={item.key}
                item={item}
                active={activeMenu === item.key}
                onClick={() => onSelectMenu(item)}
              />
            ))}
          </div>

          <p className="mt-4 px-2.5 text-[10px] text-white/55">
            {STORE_BRAND.version}
          </p>
        </div>
      </div>
    </aside>
  );
}
