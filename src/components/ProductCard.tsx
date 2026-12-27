import { Heart, Plus } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPrice } from '../data/catalog';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelect: (product: Product) => void;
}

export function ProductCard({
  product,
  isSaved,
  onToggleSave,
  onQuickAdd,
  onSelect,
}: ProductCardProps) {
  return (
    <article className="group h-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-2 sm:p-2.5 flex flex-col justify-between gap-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-light-outline">
      <div className="flex flex-col gap-2">
        <div className="relative aspect-square w-full rounded-sm overflow-hidden bg-light-surface-container-low border border-light-outline-variant">
          <button
            type="button"
            onClick={() => onSelect(product)}
            aria-label={`View details for ${product.name}`}
            className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary"
          >
            <ProductMedia
              product={product}
              className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            aria-pressed={isSaved}
            className={`absolute top-2 right-2 w-8 h-8 sm:w-9 sm:h-9 rounded bg-light-surface-container-lowest/95 border border-light-outline-variant inline-flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary ${
              isSaved
                ? 'text-light-secondary border-light-secondary/40'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.9}
              fill={isSaved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="flex flex-col gap-0.5 px-1 text-left focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm"
        >
          <span className="font-label text-[11px] sm:text-xs font-medium tracking-[0.02em] text-light-on-surface-variant">
            {product.categoryLabel}
          </span>
          <h3 className="font-title text-[14px] sm:text-[15px] leading-[1.35] font-semibold text-light-on-surface text-balance group-hover:text-light-primary transition-colors duration-150">
            {product.name}
          </h3>
        </button>
      </div>

      <footer className="flex items-center justify-between px-1 pt-1">
        <span className="font-mono text-[14px] font-semibold tabular-nums text-light-on-surface">
          {formatPrice(product.price)}
        </span>
        <button
          type="button"
          onClick={() => onQuickAdd(product)}
          aria-label={`Add ${product.name} to bag`}
          className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded bg-light-surface-container text-light-primary border border-light-outline-variant hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
