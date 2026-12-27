import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { BagItem, ConfirmedOrder, Product } from '../types/store';
import { BagContent } from './BagContent';

interface BagDrawerProps {
  open: boolean;
  totalCount: number;
  items: BagItem[];
  products: Product[];
  recentOrder: ConfirmedOrder | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onPlaceOrder: (order: Omit<ConfirmedOrder, 'orderNumber' | 'placedAt'>) => void;
  onClearRecentOrder: () => void;
  onContinueShopping: () => void;
}

export function BagDrawer({
  open,
  totalCount,
  items,
  products,
  recentOrder,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onClearRecentOrder,
  onContinueShopping,
}: BagDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-light-on-background/40 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-light-surface-container-lowest border-l border-light-outline-variant flex flex-col animate-drawer-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
          <div className="flex items-baseline gap-2.5">
            <h2
              id="bag-drawer-title"
              className="font-headline text-[20px] font-semibold text-light-on-surface"
            >
              Shopping Bag
            </h2>
            <span className="font-mono text-xs tabular-nums text-light-on-surface-variant">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <BagContent
            items={items}
            products={products}
            recentOrder={recentOrder}
            onUpdateQuantity={onUpdateQuantity}
            onRemoveItem={onRemoveItem}
            onPlaceOrder={onPlaceOrder}
            onClearRecentOrder={onClearRecentOrder}
            onContinueShopping={() => {
              onClose();
              onContinueShopping();
            }}
          />
        </div>
      </aside>
    </div>
  );
}
