export type DepartmentId = 'all' | 'pens-paper' | 'books' | 'makeup-lotions' | 'hair';

export type NavTab = 'home' | 'browse' | 'bag' | 'saved';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex?: string;
}

export interface Product {
  id: string;
  name: string;
  categoryLabel: string;
  department: Exclude<DepartmentId, 'all'>;
  price: number;
  image?: string;
  artwork?: 'sketchbook';
  imageAlt: string;
  searchKeywords: string;
  description: string;
  details: string[];
  variants: ProductVariant[];
  stockNote: string;
}

export interface BagItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ConfirmedOrder {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  address: string;
  postalCode: string;
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
}
