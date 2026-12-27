import { useEffect, useState } from 'react';
import { Heart, Minus, Plus, X } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPrice } from '../data/catalog';
import { ProductMedia } from './ProductMedia';

interface ProductDetailModalProps {
  product: Product | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (productId: string) => void;
  onAddToBag: (product: Product, variantId: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  isSaved,
  onClose,
  onToggleSave,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleSubmit = () => {
    onAddToBag(product, activeVariant.id, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-light-on-background/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-lg sm:rounded bg-light-surface-container-lowest border border-light-outline-variant shadow-xl grid grid-cols-1 sm:grid-cols-12 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:col-span-6 relative bg-light-surface-container-low border-b sm:border-b-0 sm:border-r border-light-outline-variant aspect-[4/3] sm:aspect-auto sm:min-h-[420px]">
          <ProductMedia product={product} className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="sm:hidden absolute top-3 right-3 w-10 h-10 rounded bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-on-surface inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="sm:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 font-label text-xs font-medium text-light-on-surface-variant">
                  <span>{product.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className={product.stockNote === 'Low stock' ? 'text-light-secondary' : 'text-light-primary'}>
                    {product.stockNote}
                  </span>
                </div>
                <h2
                  id="product-detail-title"
                  className="font-headline text-[24px] leading-[1.2] font-semibold text-light-on-surface text-balance"
                >
                  {product.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="hidden sm:inline-flex w-9 h-9 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-mono text-[18px] font-semibold tabular-nums text-light-on-surface">
              {formatPrice(product.price)}
            </p>

            <p className="font-body text-[14px] leading-[1.6] text-light-on-surface-variant">
              {product.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-body text-xs text-light-on-surface-variant border-y border-light-outline-variant/60 py-3">
              {product.details.map((detail, idx) => (
                <span key={detail} className="inline-flex items-center gap-2.5">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{detail}</span>
                </span>
              ))}
            </div>

            {product.variants.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-label text-xs font-medium text-light-on-surface-variant">
                  Finish — <strong className="font-semibold text-light-on-surface">{activeVariant.label}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                        }`}
                      >
                        {variant.swatchHex && (
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: variant.swatchHex }}
                            aria-hidden="true"
                          />
                        )}
                        <span>{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center gap-3">
              <div
                className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-low shrink-0"
                aria-label="Quantity selector"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high transition-colors rounded-l"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-11 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high transition-colors rounded-r"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 h-11 px-5 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Add to Bag · {formatPrice(product.price * quantity)}
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                aria-label={isSaved ? 'Remove from saved' : 'Save item'}
                aria-pressed={isSaved}
                className={`w-11 h-11 rounded border inline-flex items-center justify-center shrink-0 transition-colors ${
                  isSaved
                    ? 'text-light-secondary border-light-secondary/50 bg-light-surface-container-low'
                    : 'text-light-on-surface-variant border-light-outline-variant hover:text-light-primary'
                }`}
              >
                <Heart
                  className="w-4 h-4"
                  fill={isSaved ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
