import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchPublicSettings } from '../lib/api';
import type { CartItem, Product, StoreSettings } from '../types';

const CART_KEY = 'beadi_cart_v1';
const WISHLIST_KEY = 'beadi_wishlist_v1';

const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'beadi',
  store_tagline: 'Creaciones navideñas en Hama Beads hechos a mano',
  currency_code: 'PEN',
  currency_symbol: 'S/',
  whatsapp_number: '51987552059',
  whatsapp_display: '+51 987 552 059',
  whatsapp_greeting: '¡Hola beadi! Quiero confirmar este pedido navideño de Hama Beads:',
  promo_title: 'Destapa Ofertas Navideñas Exclusivas',
  promo_description:
    'Combos, adornos de árbol y kits DIY en Hama Beads con precios especiales de temporada para sorprender en esta Navidad.',
};

interface StoreContextValue {
  cart: CartItem[];
  wishlist: Product[];
  settings: StoreSettings;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  toast: string | null;
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: number) => boolean;
  cartCount: number;
  cartSubtotal: number;
  cartTotal: number;
  cartSavings: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchPublicSettings()
      .then((s) => setSettings(s))
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignorar cuota
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignorar cuota
    }
  }, [wishlist]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) {
      showToast('Producto sin stock por el momento');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.product.id === product.id ? { product, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
    showToast(`"${product.name}" agregado al carrito`);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(item.product.stock, quantity) }
          : item
      )
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        showToast(`Quitado de favoritos`);
        return prev.filter((p) => p.id !== product.id);
      }
      showToast(`Guardado en favoritos`);
      return [product, ...prev];
    });
  };

  const isWishlisted = (productId: number) => wishlist.some((p) => p.id === productId);

  const totals = useMemo(() => {
    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    const cartSubtotal = Number(
      cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0).toFixed(2)
    );
    const cartTotal = Number(
      cart.reduce((acc, item) => acc + item.product.finalPrice * item.quantity, 0).toFixed(2)
    );
    const cartSavings = Number((cartSubtotal - cartTotal).toFixed(2));
    return { cartCount, cartSubtotal, cartTotal, cartSavings };
  }, [cart]);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        settings,
        isCartOpen,
        isWishlistOpen,
        isSearchOpen,
        toast,
        setCartOpen,
        setWishlistOpen,
        setSearchOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        ...totals,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full bg-[#1E3A28] px-5 py-3 text-sm font-semibold text-white shadow-xl border border-[#F4A968]/40">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
