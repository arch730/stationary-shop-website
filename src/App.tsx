import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Heart,
  Home,
  LayoutGrid,
  Search,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import {
  DEPARTMENTS,
  HERO_IMAGE,
  INITIAL_BAG,
  PRODUCTS,
} from './data/catalog';
import type {
  BagItem,
  ConfirmedOrder,
  DepartmentId,
  NavTab,
  Product,
  SortOption,
} from './types/store';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { BagDrawer } from './components/BagDrawer';
import { BagContent } from './components/BagContent';

const STORAGE_KEYS = {
  bag: 'sundry-goods-bag-v1',
  saved: 'sundry-goods-saved-v1',
  order: 'sundry-goods-last-order-v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [bag, setBag] = useState<BagItem[]>(() => readStorage(STORAGE_KEYS.bag, INITIAL_BAG));
  const [savedIds, setSavedIds] = useState<string[]>(() => readStorage(STORAGE_KEYS.saved, []));
  const [recentOrder, setRecentOrder] = useState<ConfirmedOrder | null>(() =>
    readStorage(STORAGE_KEYS.order, null)
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isBagDrawerOpen, setIsBagDrawerOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bag));
    } catch {
      // Ignore storage quota issues.
    }
  }, [bag]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota issues.
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      if (recentOrder) {
        window.localStorage.setItem(STORAGE_KEYS.order, JSON.stringify(recentOrder));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.order);
      }
    } catch {
      // Ignore storage quota issues.
    }
  }, [recentOrder]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  };

  const totalBagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesDept = activeDepartment === 'all' || product.department === activeDepartment;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.categoryLabel.toLowerCase().includes(query) ||
        product.searchKeywords.toLowerCase().includes(query);
      return matchesDept && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [activeDepartment, searchQuery, sortBy]);

  const savedProducts = useMemo(
    () => PRODUCTS.filter((product) => savedIds.includes(product.id)),
    [savedIds]
  );

  const handleToggleSave = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      if (product) {
        showToast(exists ? `Removed ${product.name}` : `Saved ${product.name}`);
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleAddToBag = (product: Product, variantId?: string, quantity = 1) => {
    const resolvedVariantId = variantId ?? product.variants[0]?.id ?? 'default';
    setRecentOrder(null);
    setBag((prev) => {
      const index = prev.findIndex(
        (entry) => entry.productId === product.id && entry.variantId === resolvedVariantId
      );
      if (index >= 0) {
        const next = [...prev];
        next[index] = { ...next[index], quantity: next[index].quantity + quantity };
        return next;
      }
      return [...prev, { productId: product.id, variantId: resolvedVariantId, quantity }];
    });
    showToast(`${product.name} added to bag`);
  };

  const handleUpdateQuantity = (productId: string, variantId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setBag((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handlePlaceOrder = (payload: Omit<ConfirmedOrder, 'orderNumber' | 'placedAt'>) => {
    const orderNumber = `#SG-${Math.floor(1040 + Math.random() * 8900)}`;
    setRecentOrder({
      ...payload,
      orderNumber,
      placedAt: new Date().toISOString(),
    });
    setBag([]);
    showToast(`Order ${orderNumber} confirmed`);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (activeTab === 'home') {
      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (activeTab === 'bag' || activeTab === 'saved') {
      setActiveTab('browse');
    }
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setActiveDepartment('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters = activeDepartment !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface pb-20 md:pb-0">
      {/* Top Bar: compact mobile header + clean 3-zone desktop header */}
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-light-primary rounded"
          >
            <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="font-headline text-[20px] leading-none font-semibold text-light-on-surface">
              Sundry Goods
            </span>
          </button>

          {/* Zone 2: Desktop concise navigation links */}
          <nav
            aria-label="Desktop navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'browse', label: 'Browse' },
                { id: 'saved', label: `Saved${savedIds.length > 0 ? ` (${savedIds.length})` : ''}` },
              ] as const
            ).map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleSelectTab(link.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 ${
                    isActive
                      ? 'text-light-primary border-light-primary font-semibold'
                      : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (Shopping Bag) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsBagDrawerOpen(true)}
              aria-label={`Open shopping bag, ${totalBagCount} items`}
              className="relative inline-flex items-center justify-center gap-2 h-9 w-9 md:w-auto md:px-3.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low hover:border-light-outline transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden md:inline font-label text-xs font-semibold">Bag</span>
              <span
                className="absolute -top-1.5 -right-1.5 md:static md:min-w-[20px] min-w-[16px] h-4 md:h-5 px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-[11px] font-semibold tabular-nums inline-flex items-center justify-center"
              >
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-8 pb-12 flex flex-col gap-6 md:gap-9">
        {/* Search Bar + Department Filter Bar (visible on Home & Browse) */}
        {(activeTab === 'home' || activeTab === 'browse') && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              {/* Department Filter Chips */}
              <div
                aria-label="Shop by department"
                className="-mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto no-scrollbar"
              >
                <div className="flex items-center gap-2 pb-0.5 md:pb-0">
                  {DEPARTMENTS.map((dept) => {
                    const isSelected = activeDepartment === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => setActiveDepartment(dept.id)}
                        aria-pressed={isSelected}
                        className={`inline-flex items-center justify-center px-4 py-2 rounded-full border font-label text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          isSelected
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                        }`}
                      >
                        {dept.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="w-full md:w-72 lg:w-80 flex items-center gap-2 px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant focus-within:border-light-primary transition-colors duration-150 shrink-0"
              >
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-primary shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search pens, books, makeup, lotions, hair"
                  placeholder="Search pens, notebooks, lotions..."
                  className="w-full bg-transparent border-0 p-0 font-body text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface shrink-0"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </form>
            </div>
          </div>
        )}

        {/* HOME VIEW */}
        {activeTab === 'home' && (
          <>
            {/* Seasonal Hero Banner */}
            <section aria-label="Featured seasonal collection">
              <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 lg:order-2 relative aspect-video lg:aspect-auto lg:min-h-[340px] bg-light-surface-container-low border-b lg:border-b-0 lg:border-l border-light-outline-variant">
                  {heroImageError ? (
                    <div className="w-full h-full flex items-center justify-center bg-light-surface-container-low text-light-on-surface-variant p-8">
                      <span className="font-headline text-2xl">Sundry Goods Weekly Edit</span>
                    </div>
                  ) : (
                    <img
                      src={HERO_IMAGE}
                      alt="Curated flatlay of gel pens, sage linen notebook, oat milk hand lotion, and tortoiseshell hair clip"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImageError(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="lg:col-span-5 lg:order-1 p-5 sm:p-7 lg:p-10 flex flex-col justify-center gap-3">
                  <span className="font-label text-xs font-medium text-light-secondary tracking-[0.02em]">
                    Weekly Edit
                  </span>
                  <h1 className="font-display text-[28px] sm:text-[34px] lg:text-[40px] leading-[1.15] tracking-[-0.02em] font-semibold text-light-on-surface text-balance">
                    Desk &amp; vanity, stocked for the week.
                  </h1>
                  <p className="font-body text-[14px] sm:text-[15px] leading-[1.55] text-light-on-surface-variant max-w-md">
                    Fine-tip pens, dot-grid books, lip sets, botanical lotions, and everyday hair clips.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                    >
                      Shop New Arrivals
                    </button>
                  </div>
                </div>
              </article>
            </section>

            {/* Bestsellers Product Grid */}
            <section
              ref={catalogSectionRef}
              aria-label="Bestsellers and new arrivals"
              className="flex flex-col gap-4"
            >
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <h2 className="font-headline text-[22px] sm:text-[26px] leading-[1.2] font-semibold text-light-on-surface">
                    {activeDepartment === 'all'
                      ? 'Bestsellers'
                      : DEPARTMENTS.find((d) => d.id === activeDepartment)?.label}
                  </h2>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="font-label text-xs font-medium text-light-secondary hover:underline whitespace-nowrap"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                <span className="font-mono text-xs font-medium tabular-nums text-light-on-surface-variant whitespace-nowrap">
                  {filteredProducts.length === 1
                    ? '1 item'
                    : `${filteredProducts.length} items`}
                </span>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6 items-stretch">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isSaved={savedIds.includes(product.id)}
                      onToggleSave={handleToggleSave}
                      onQuickAdd={(p) => handleAddToBag(p)}
                      onSelect={setSelectedProduct}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest py-12 px-6 text-center flex flex-col items-center gap-3">
                  <p className="font-body text-sm text-light-on-surface-variant max-w-sm">
                    No items match that filter. Try another department or clear your search.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-label text-xs font-semibold text-light-on-surface transition-colors"
                  >
                    Show all goods
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* BROWSE VIEW */}
        {activeTab === 'browse' && (
          <section aria-label="Full catalog" className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-light-outline-variant/70 pb-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-[26px] sm:text-[32px] leading-[1.15] font-semibold text-light-on-surface">
                  Browse Catalog
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant">
                  {filteredProducts.length === 1
                    ? 'Showing 1 everyday good'
                    : `Showing ${filteredProducts.length} everyday goods`}
                  {activeDepartment !== 'all'
                    ? ` in ${DEPARTMENTS.find((d) => d.id === activeDepartment)?.label}`
                    : ''}
                  .
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="font-label text-xs font-medium text-light-secondary hover:underline whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}
                <label className="inline-flex items-center gap-2 text-xs font-medium text-light-on-surface-variant">
                  <span className="whitespace-nowrap">Sort</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-9 px-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-xs font-medium text-light-on-surface focus:outline-none focus:border-light-primary"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Name: A–Z</option>
                  </select>
                </label>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6 items-stretch">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={savedIds.includes(product.id)}
                    onToggleSave={handleToggleSave}
                    onQuickAdd={(p) => handleAddToBag(p)}
                    onSelect={setSelectedProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest py-12 px-6 text-center flex flex-col items-center gap-3">
                <p className="font-body text-sm text-light-on-surface-variant max-w-sm">
                  No items match that filter. Try another department or clear your search.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-label text-xs font-semibold text-light-on-surface transition-colors"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>
        )}

        {/* SAVED VIEW */}
        {activeTab === 'saved' && (
          <section aria-label="Saved items" className="flex flex-col gap-5">
            <div className="flex items-baseline justify-between border-b border-light-outline-variant/70 pb-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-[26px] sm:text-[32px] leading-[1.15] font-semibold text-light-on-surface">
                  Saved Goods
                </h1>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Items you bookmarked for later.
                </p>
              </div>
              <span className="font-mono text-xs font-medium tabular-nums text-light-on-surface-variant">
                {savedProducts.length === 1 ? '1 item' : `${savedProducts.length} items`}
              </span>
            </div>

            {savedProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6 items-stretch">
                {savedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={true}
                    onToggleSave={handleToggleSave}
                    onQuickAdd={(p) => handleAddToBag(p)}
                    onSelect={setSelectedProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest py-14 px-6 text-center flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant inline-flex items-center justify-center">
                  <Heart className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                    Nothing saved yet
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Tap the heart on any item to keep a short list for your next restock.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectTab('browse')}
                  className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-sm font-semibold transition-colors"
                >
                  Browse Goods
                </button>
              </div>
            )}
          </section>
        )}

        {/* DEDICATED BAG VIEW (primarily for mobile Bag tab) */}
        {activeTab === 'bag' && (
          <section aria-label="Shopping bag" className="max-w-2xl w-full mx-auto flex flex-col gap-5">
            <div className="flex items-baseline justify-between border-b border-light-outline-variant/70 pb-4">
              <h1 className="font-headline text-[26px] sm:text-[32px] leading-[1.15] font-semibold text-light-on-surface">
                Shopping Bag
              </h1>
              <span className="font-mono text-xs font-medium tabular-nums text-light-on-surface-variant">
                {totalBagCount === 1 ? '1 item' : `${totalBagCount} items`}
              </span>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6">
              <BagContent
                items={bag}
                products={PRODUCTS}
                recentOrder={recentOrder}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onPlaceOrder={handlePlaceOrder}
                onClearRecentOrder={() => setRecentOrder(null)}
                onContinueShopping={() => handleSelectTab('home')}
              />
            </div>
          </section>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-low/60 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-light-on-surface-variant">
          <div className="flex items-center gap-2">
            <span className="font-headline text-sm font-semibold text-light-on-surface">
              Sundry Goods
            </span>
            <span aria-hidden="true">·</span>
            <span>Free shipping on orders over $45</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {DEPARTMENTS.filter((d) => d.id !== 'all').map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => {
                  setActiveDepartment(dept.id);
                  handleSelectTab('browse');
                }}
                className="hover:text-light-primary transition-colors whitespace-nowrap"
              >
                {dept.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface border border-light-outline-variant font-label text-xs font-medium whitespace-nowrap shadow-md animate-toast-in"
        >
          {toastMessage}
        </div>
      )}

      {/* Fixed Bottom 4-Tab Mobile Navigation (matches Stitch design) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant"
      >
        <div className="grid grid-cols-4 h-16">
          {(
            [
              { id: 'home', label: 'Home', Icon: Home },
              { id: 'browse', label: 'Browse', Icon: LayoutGrid },
              { id: 'bag', label: 'Bag', Icon: ShoppingBag, badge: totalBagCount },
              { id: 'saved', label: 'Saved', Icon: Heart, dotCount: savedIds.length },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 ${
                  isActive
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.2 : 1.8}
                  fill={isActive && (tab.id === 'home' || tab.id === 'saved') ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span className="font-label text-[11px] leading-none font-medium">
                  {tab.label}
                </span>
                {'badge' in tab && tab.badge > 0 && (
                  <span className="absolute top-1.5 right-[calc(50%-20px)] min-w-[16px] h-[16px] px-1 rounded-full bg-light-secondary text-light-on-secondary font-mono text-[10px] font-semibold tabular-nums inline-flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
                {'dotCount' in tab && tab.dotCount > 0 && (
                  <span className="absolute top-1.5 right-[calc(50%-19px)] min-w-[15px] h-[15px] px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-[10px] font-semibold tabular-nums inline-flex items-center justify-center">
                    {tab.dotCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleSave={handleToggleSave}
        onAddToBag={handleAddToBag}
      />

      {/* Slide-Over Shopping Bag Drawer */}
      <BagDrawer
        open={isBagDrawerOpen}
        totalCount={totalBagCount}
        items={bag}
        products={PRODUCTS}
        recentOrder={recentOrder}
        onClose={() => setIsBagDrawerOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onClearRecentOrder={() => setRecentOrder(null)}
        onContinueShopping={() => handleSelectTab('browse')}
      />
    </div>
  );
}
