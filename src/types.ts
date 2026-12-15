export interface Collection {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
  productCount: number;
  eventTag?: StoreTheme;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPercent: number;
  finalPrice: number;
  stock: number;
  imageUrl: string;
  collectionId: number;
  collectionName: string;
  collectionSlug: string;
  beadSize: 'MINI' | 'MIDI';
  productType: 'FIGURE' | 'DIY_KIT' | 'PACK';
  giftAudience: 'KIDS' | 'ADULTS' | 'ALL';
  dimensions: string;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
  eventTag?: StoreTheme;
  createdAt: string;
}

export type StoreTheme = 'NONE' | 'CHRISTMAS';

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  store_theme: StoreTheme;
  currency_code: string;
  currency_symbol: string;
  whatsapp_number: string;
  whatsapp_display: string;
  whatsapp_greeting: string;
  promo_title: string;
  promo_description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderResponse {
  order: {
    id: number;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    notes: string;
    subtotal: number;
    discountTotal: number;
    total: number;
    status: string;
  };
  items: Array<{
    productId: number;
    productName: string;
    beadSize: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  whatsappMessage: string;
  whatsappUrl: string;
}
