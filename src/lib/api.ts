import type { Collection, OrderResponse, Product, StoreSettings } from '../types';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL || 'http://localhost:3001').replace(/\/$/, '');

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Error de conexión con la tienda.');
  }
  return data as T;
}

export interface ProductFilters {
  q?: string;
  collection?: string;
  beadSize?: string;
  productType?: string;
  audience?: string;
  minPrice?: string;
  maxPrice?: string;
  bestSeller?: boolean;
  featured?: boolean;
  onSale?: boolean;
  sort?: string;
}

export function fetchCollections(): Promise<Collection[]> {
  return request<Collection[]>('/api/collections');
}

export function fetchPublicSettings(): Promise<StoreSettings> {
  return request<StoreSettings>('/api/settings/public');
}

export function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.collection && filters.collection !== 'all') params.set('collection', filters.collection);
  if (filters.beadSize && filters.beadSize !== 'ALL') params.set('beadSize', filters.beadSize);
  if (filters.productType && filters.productType !== 'ALL') params.set('productType', filters.productType);
  if (filters.audience && filters.audience !== 'ALL') params.set('audience', filters.audience);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.bestSeller) params.set('bestSeller', 'true');
  if (filters.featured) params.set('featured', 'true');
  if (filters.onSale) params.set('onSale', 'true');
  if (filters.sort) params.set('sort', filters.sort);

  const qs = params.toString();
  return request<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
}

export function fetchProductBySlug(
  slug: string
): Promise<{ product: Product; related: Product[] }> {
  return request<{ product: Product; related: Product[] }>(`/api/products/${encodeURIComponent(slug)}`);
}

export interface CartValidationResponse {
  valid: boolean;
  warnings: string[];
  items: Array<{
    product: Product;
    requestedQuantity: number;
    validQuantity: number;
  }>;
  totalUnits: number;
  total: number;
}

export function validateCart(
  items: Array<{ productId: number; quantity: number }>
): Promise<CartValidationResponse> {
  return request<CartValidationResponse>('/api/cart/validate', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export function createOrder(payload: {
  customerName: string;
  customerPhone?: string;
  shippingAddress?: string;
  notes?: string;
  items: Array<{ productId: number; quantity: number }>;
}): Promise<OrderResponse> {
  return request<OrderResponse>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
