import type { BagItem, DepartmentId, Product } from '../types/store';

export const HERO_IMAGE = '/src/assets/images/hero_stationery_beauty_1798353418591.jpg';

export const FREE_SHIPPING_THRESHOLD = 45;
export const STANDARD_SHIPPING_RATE = 5.5;

export interface DepartmentOption {
  id: DepartmentId;
  label: string;
}

export const DEPARTMENTS: DepartmentOption[] = [
  { id: 'all', label: 'All Goods' },
  { id: 'pens-paper', label: 'Pens & Paper' },
  { id: 'books', label: 'Books' },
  { id: 'makeup-lotions', label: 'Makeup & Lotions' },
  { id: 'hair', label: 'Hair' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'fine-tip-marker-set',
    name: 'Fine-Tip Marker Set',
    categoryLabel: 'Pens & Paper',
    department: 'pens-paper',
    price: 14.0,
    image: '/src/assets/images/prod_marker_set_1798353420428.jpg',
    imageAlt: 'Fine-Tip Marker Set of 6 botanical ink pens',
    searchKeywords: 'pens markers ink stationery drawing desk fine-tip',
    description:
      'Six water-based archival fineliners in calm botanical tones. Built with 0.5 mm precision nibs that glide across dot-grid and cotton paper without feathering or bleed-through.',
    details: ['0.5 mm tip', 'Pack of 6', 'Low-odor ink'],
    variants: [
      { id: 'botanical', label: 'Botanical Set', swatchHex: '#034435' },
      { id: 'earth', label: 'Warm Earth', swatchHex: '#9E4229' },
    ],
    stockNote: 'In stock',
  },
  {
    id: 'spiral-pocket-notebook',
    name: 'Spiral Pocket Notebook',
    categoryLabel: 'Pens & Paper',
    department: 'pens-paper',
    price: 9.5,
    image: '/src/assets/images/prod_notebook_1798353419506.jpg',
    imageAlt: 'Spiral Pocket Notebook in forest green cover',
    searchKeywords: 'notebook spiral pocket paper dot-grid stationery',
    description:
      'A lay-flat pocket notebook bound with matte bronze wire and a heavy forest-green cardstock cover. Filled with 120 numbered dot-grid sheets sized for coat pockets and small totes.',
    details: ['4 × 6 in', '120 pages', '100 gsm dot-grid'],
    variants: [
      { id: 'forest', label: 'Forest Green', swatchHex: '#034435' },
      { id: 'stone', label: 'Sage Stone', swatchHex: '#9DB2A6' },
    ],
    stockNote: 'In stock',
  },
  {
    id: 'velvet-lip-cheek-duo',
    name: 'Velvet Lip & Cheek Duo',
    categoryLabel: 'Makeup Sets',
    department: 'makeup-lotions',
    price: 18.0,
    image: '/src/assets/images/prod_makeup_duo_1798353421217.jpg',
    imageAlt: 'Velvet Lip and Cheek Duo makeup set',
    searchKeywords: 'makeup lip cheek blush tint duo balm vanity',
    description:
      'A sheer cream blush compact paired with a matching matte lip tint. Formulated with shea butter and jojoba oil so color blends effortlessly with fingertips for a soft, natural flush.',
    details: ['Lip 4.2 g + Cheek 5 g', 'Fragrance-free', 'Refillable compact'],
    variants: [
      { id: 'terracotta-rose', label: 'Terracotta Rose', swatchHex: '#9E4229' },
      { id: 'fig-berry', label: 'Soft Fig', swatchHex: '#7A443D' },
    ],
    stockNote: 'In stock',
  },
  {
    id: 'oat-milk-hand-lotion',
    name: 'Oat Milk Hand Lotion',
    categoryLabel: 'Lotions',
    department: 'makeup-lotions',
    price: 12.0,
    image: '/src/assets/images/prod_hand_lotion_1798353420400.jpg',
    imageAlt: 'Oat Milk Hand Lotion aluminum tube',
    searchKeywords: 'lotion cream hand oat milk moisturizer skincare tube',
    description:
      'Fast-absorbing botanical hand cream housed in a recyclable brushed aluminum tube. Colloidal oat extract and sweet almond oil calm dry skin without leaving a glossy residue on keyboards or paper.',
    details: ['75 ml / 2.5 fl oz', 'Aluminum tube', 'Unscented'],
    variants: [
      { id: 'unscented', label: 'Oat & Almond', swatchHex: '#E7E9E6' },
      { id: 'cedar', label: 'Hinoki & Oat', swatchHex: '#BFC9C3' },
    ],
    stockNote: 'In stock',
  },
  {
    id: 'claw-clip-scrunchie',
    name: 'Claw Clip & Scrunchie',
    categoryLabel: 'Hair',
    department: 'hair',
    price: 11.0,
    image: '/src/assets/images/prod_hair_clips_1798353420774.jpg',
    imageAlt: 'Tortoiseshell Claw Clip and Satin Scrunchie',
    searchKeywords: 'hair clip claw scrunchie tortoiseshell acetate accessories',
    description:
      'An everyday hair pairing: a curved cellulose acetate claw clip with smooth rounded teeth and a crease-free silk-satin scrunchie in muted sage. Designed to hold thick or fine hair comfortably all day.',
    details: ['3.5 in acetate clip', 'Satin scrunchie', 'Strong spring hinge'],
    variants: [
      { id: 'tortoise-sage', label: 'Tortoise & Sage', swatchHex: '#7A4A1D' },
      { id: 'espresso-oat', label: 'Espresso & Oat', swatchHex: '#46342A' },
    ],
    stockNote: 'In stock',
  },
  {
    id: 'cloth-bound-sketchbook',
    name: 'Cloth-Bound Sketchbook',
    categoryLabel: 'Books',
    department: 'books',
    price: 16.5,
    artwork: 'sketchbook',
    imageAlt: 'Cloth-Bound Sketchbook in sage linen with woven bookmark ribbon and brass pen',
    searchKeywords: 'books sketchbook journal linen cloth paper drawing',
    description:
      'Smyth-sewn linen hardcover sketchbook built to open flat across every spread. Uncoated ivory cotton-blend pages handle pencil, ink, and light gouache washes with gentle tooth.',
    details: ['5.5 × 8.5 in', '160 pages', '130 gsm ivory paper'],
    variants: [
      { id: 'sage-linen', label: 'Sage Linen', swatchHex: '#6F8B7E' },
      { id: 'moss-cloth', label: 'Forest Cloth', swatchHex: '#034435' },
    ],
    stockNote: 'Low stock',
  },
];

// Matches the initial "2" bag badge shown in the Sundry Goods design artifact.
export const INITIAL_BAG: BagItem[] = [
  { productId: 'fine-tip-marker-set', variantId: 'botanical', quantity: 1 },
  { productId: 'oat-milk-hand-lotion', variantId: 'unscented', quantity: 1 },
];

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
