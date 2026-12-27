import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { BagItem, ConfirmedOrder, Product } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_RATE,
  formatPrice,
} from '../data/catalog';
import { ProductMedia } from './ProductMedia';

interface BagContentProps {
  items: BagItem[];
  products: Product[];
  recentOrder: ConfirmedOrder | null;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onPlaceOrder: (order: Omit<ConfirmedOrder, 'orderNumber' | 'placedAt'>) => void;
  onClearRecentOrder: () => void;
  onContinueShopping: () => void;
}

export function BagContent({
  items,
  products,
  recentOrder,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onClearRecentOrder,
  onContinueShopping,
}: BagContentProps) {
  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState('');

  const resolvedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      return { ...item, product, variant };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const totalCount = resolvedItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shipping = resolvedItems.length === 0 || qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_RATE;
  const total = subtotal + shipping;
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Please fill in your name, email, street address, and postal code.');
      return;
    }
    setFormError('');
    onPlaceOrder({
      customerName: customerName.trim(),
      email: email.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      itemCount: totalCount,
      subtotal,
      shipping,
      total,
    });
    setStep('bag');
    setCustomerName('');
    setEmail('');
    setAddress('');
    setPostalCode('');
  };

  if (recentOrder && resolvedItems.length === 0) {
    return (
      <div className="flex flex-col items-start gap-5 py-6">
        <div className="w-11 h-11 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-xs font-medium text-light-primary tabular-nums">
            Order {recentOrder.orderNumber} Confirmed — Preparing Shipment
          </span>
          <h3 className="font-headline text-[24px] leading-[1.2] font-semibold text-light-on-surface">
            Thank you, {recentOrder.customerName}.
          </h3>
          <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
            A receipt was prepared for <span className="text-light-on-surface">{recentOrder.email}</span>.
            Your {recentOrder.itemCount === 1 ? 'item' : `${recentOrder.itemCount} items`} will ship to{' '}
            {recentOrder.address}, {recentOrder.postalCode}.
          </p>
        </div>

        <div className="w-full rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2 font-body text-sm">
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">Subtotal</span>
            <span className="font-mono tabular-nums">{formatPrice(recentOrder.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">Shipping</span>
            <span className="font-mono tabular-nums">
              {recentOrder.shipping === 0 ? 'Free' : formatPrice(recentOrder.shipping)}
            </span>
          </div>
          <div className="border-t border-light-outline-variant pt-2 mt-1 flex justify-between font-semibold">
            <span>Total Paid</span>
            <span className="font-mono tabular-nums">{formatPrice(recentOrder.total)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClearRecentOrder();
            onContinueShopping();
          }}
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  if (resolvedItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-4 py-14 px-4">
        <div className="w-12 h-12 rounded bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant inline-flex items-center justify-center">
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1 max-w-xs">
          <h3 className="font-headline text-xl font-semibold text-light-on-surface">
            Your bag is empty
          </h3>
          <p className="font-body text-sm text-light-on-surface-variant">
            Browse pens, pocket notebooks, botanical lotions, and everyday hair essentials.
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors"
        >
          Browse Goods
        </button>
      </div>
    );
  }

  if (step === 'checkout') {
    return (
      <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-5 py-1">
        <button
          type="button"
          onClick={() => setStep('bag')}
          className="self-start inline-flex items-center gap-1.5 font-label text-xs font-medium text-light-on-surface-variant hover:text-light-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to bag
        </button>

        <div className="flex flex-col gap-1">
          <h3 className="font-headline text-[22px] font-semibold text-light-on-surface">
            Shipping details
          </h3>
          <p className="font-body text-xs text-light-on-surface-variant">
            Payment is collected on delivery or mock-settled locally for this storefront demo.
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-light-on-surface">Full name</span>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Maya Patel"
              className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-light-on-surface">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@example.com"
              className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-light-on-surface">Street address</span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="412 Maple Street, Apt 2B"
              className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-light-on-surface">Postal code</span>
            <input
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="94107"
              className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-sm font-mono tabular-nums text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
            />
          </label>
        </div>

        {formError && (
          <p role="alert" className="text-xs font-medium text-light-error">
            {formError}
          </p>
        )}

        <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">
              Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})
            </span>
            <span className="font-mono tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">Shipping</span>
            <span className="font-mono tabular-nums">
              {shipping === 0 ? 'Free' : formatPrice(shipping)}
            </span>
          </div>
          <div className="border-t border-light-outline-variant pt-2 mt-1 flex justify-between font-semibold">
            <span>Order Total</span>
            <span className="font-mono tabular-nums">{formatPrice(total)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full h-11 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors"
        >
          Place Order · {formatPrice(total)}
        </button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Free shipping progress indicator */}
      <div className="flex flex-col gap-2 pb-4 border-b border-light-outline-variant/70">
        <div className="flex items-center justify-between text-xs font-medium">
          <span className="text-light-on-surface">
            {qualifiesFreeShipping
              ? 'Free standard shipping unlocked'
              : `Add ${formatPrice(remainingForFree)} for free standard shipping`}
          </span>
          <span className="font-mono tabular-nums text-light-on-surface-variant">
            {formatPrice(FREE_SHIPPING_THRESHOLD)}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-light-surface-container-high overflow-hidden">
          <div
            className="h-full bg-light-primary transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
      </div>

      {/* Itemized list */}
      <ul className="flex flex-col divide-y divide-light-outline-variant/70">
        {resolvedItems.map(({ product, variant, quantity }) => (
          <li
            key={`${product.id}-${variant.id}`}
            className="py-4 first:pt-0 flex items-start gap-3.5"
          >
            <div className="w-20 h-20 rounded-sm overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0">
              <ProductMedia product={product} />
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-title text-sm font-semibold text-light-on-surface truncate">
                    {product.name}
                  </h4>
                  <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                    {variant.label}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface shrink-0">
                  {formatPrice(product.price * quantity)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-low">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, variant.id, -1)}
                    aria-label={`Decrease quantity of ${product.name}`}
                    className="w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high transition-colors rounded-l"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, variant.id, 1)}
                    aria-label={`Increase quantity of ${product.name}`}
                    className="w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high transition-colors rounded-r"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(product.id, variant.id)}
                  aria-label={`Remove ${product.name} from bag`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-light-on-surface-variant hover:text-light-error transition-colors px-2 py-1"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Totals & CTA */}
      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <span className="text-light-on-surface-variant">Subtotal</span>
          <span className="font-mono tabular-nums text-light-on-surface">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-light-on-surface-variant">Standard shipping</span>
          <span className="font-mono tabular-nums text-light-on-surface">
            {shipping === 0 ? 'Free' : formatPrice(shipping)}
          </span>
        </div>
        <div className="flex justify-between font-semibold pt-2 border-t border-light-outline-variant/60 text-base">
          <span>Total</span>
          <span className="font-mono tabular-nums">{formatPrice(total)}</span>
        </div>

        <button
          type="button"
          onClick={() => setStep('checkout')}
          className="mt-3 w-full h-11 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
