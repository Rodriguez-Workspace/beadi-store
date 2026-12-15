import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { API_URL, fetchPublicSettings, validateCart } from '../lib/api';
import { getThemeConfig, type ThemeConfig } from '../lib/theme';
import { ECOMMERCE_LIMITS } from '../lib/validation';
import type { CartItem, Product, StoreSettings, StoreTheme } from '../types';

const CART_KEY = 'beadi_cart_v1';
const WISHLIST_KEY = 'beadi_wishlist_v1';
const THEME_KEY = 'beadi_theme_v1';

function readCachedTheme(): StoreTheme {
  try {
    return localStorage.getItem(THEME_KEY) === 'CHRISTMAS' ? 'CHRISTMAS' : 'NONE';
  } catch {
    return 'NONE';
  }
}

const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'beadi',
  store_tagline: 'Creaciones en Hama Beads hechos a mano',
  store_theme: 'NONE',
  currency_code: 'PEN',
  currency_symbol: 'S/',
  whatsapp_number: '51987552059',
  whatsapp_display: '+51 987 552 059',
  whatsapp_greeting: '¡Hola beadi! Quiero confirmar este pedido de Hama Beads:',
  promo_title: 'Destapa Ofertas Navideñas Exclusivas',
  promo_description:
    'Combos, adornos de árbol y kits DIY en Hama Beads con precios especiales de temporada para sorprender en esta Navidad.',
};

function sanitizeInitialCart(rawList: unknown): CartItem[] {
  if (!Array.isArray(rawList)) return [];
  const cleaned: CartItem[] = [];
  let totalUnits = 0;

  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<CartItem>;
    if (
      !item.product ||
      typeof item.product.id !== 'number' ||
      typeof item.product.stock !== 'number' ||
      item.product.stock <= 0
    ) {
      continue;
    }

    const rawQty = Number(item.quantity);
    if (!Number.isInteger(rawQty) || rawQty < 1) continue;

    if (cleaned.length >= ECOMMERCE_LIMITS.MAX_CART_DISTINCT_ITEMS) break;

    const maxProduct = Math.min(item.product.stock, ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM);
    const remaining = ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER - totalUnits;
    const safeQty = Math.min(rawQty, maxProduct, remaining);

    if (safeQty <= 0) continue;

    cleaned.push({ product: item.product, quantity: safeQty });
    totalUnits += safeQty;
  }

  return cleaned;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: Product[];
  settings: StoreSettings;
  themeConfig: ThemeConfig;
  catalogVersion: number;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  toast: string | null;
  cartWarnings: string[];
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  syncCartWithServer: () => Promise<string[]>;
  clearCartWarnings: () => void;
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
      return raw ? sanitizeInitialCart(JSON.parse(raw)) : [];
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

  const [settings, setSettings] = useState<StoreSettings>(() => ({
    ...DEFAULT_SETTINGS,
    store_theme: readCachedTheme(),
  }));
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [cartWarnings, setCartWarnings] = useState<string[]>([]);

  const cartRef = useRef<CartItem[]>(cart);
  cartRef.current = cart;

  const syncCartWithServer = useCallback(async (): Promise<string[]> => {
    const currentCart = cartRef.current;
    if (currentCart.length === 0) {
      setCartWarnings([]);
      return [];
    }

    try {
      const res = await validateCart(
        currentCart.map((item) => ({ productId: item.product.id, quantity: item.quantity }))
      );

      setCart(
        res.items.map((entry) => ({
          product: entry.product,
          quantity: entry.validQuantity,
        }))
      );
      setCartWarnings(res.warnings);
      return res.warnings;
    } catch {
      return [];
    }
  }, []);

  const themeConfig = useMemo(() => getThemeConfig(settings.store_theme), [settings.store_theme]);

  useEffect(() => {
    document.documentElement.dataset.theme =
      settings.store_theme === 'CHRISTMAS' ? 'christmas' : 'none';
    document.title = themeConfig.pageTitle;
    try {
      localStorage.setItem(THEME_KEY, settings.store_theme);
    } catch {
      // ignorar cuota
    }
  }, [settings.store_theme, themeConfig.pageTitle]);

  const refreshSettings = useCallback(() => {
    fetchPublicSettings()
      .then((s) =>
        setSettings({
          ...s,
          store_theme: s.store_theme === 'CHRISTMAS' ? 'CHRISTMAS' : 'NONE',
        })
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Actualización en vivo mediante WebSocket (Durable Object) sin recargar la página
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let disposed = false;
    let attempt = 0;

    const wsBase = API_URL.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');

    const connect = () => {
      if (disposed || typeof WebSocket === 'undefined') return;

      try {
        ws = new WebSocket(`${wsBase}/api/ws`);
      } catch {
        return;
      }

      ws.addEventListener('open', () => {
        attempt = 0;
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as { event?: string };
          if (msg.event === 'products' || msg.event === 'collections') {
            setCatalogVersion((v) => v + 1);
            void syncCartWithServer();
          } else if (msg.event === 'settings') {
            refreshSettings();
            setCatalogVersion((v) => v + 1);
            void syncCartWithServer();
          }
        } catch {
          // ignorar mensajes que no son JSON
        }
      });

      ws.addEventListener('close', () => {
        if (disposed) return;
        const delayMs = Math.min(15000, 2000 * Math.pow(2, attempt));
        attempt += 1;
        reconnectTimer = window.setTimeout(connect, delayMs);
      });

      ws.addEventListener('error', () => {
        ws?.close();
      });
    };

    connect();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setCatalogVersion((v) => v + 1);
        refreshSettings();
        void syncCartWithServer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      disposed = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      ws?.close();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncCartWithServer, refreshSettings]);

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

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (product: Product, rawQuantity = 1) => {
      const quantity = Math.floor(Number(rawQuantity));
      if (!Number.isFinite(quantity) || quantity < 1) {
        showToast('Ingresa una cantidad válida.');
        return;
      }

      if (product.stock <= 0) {
        showToast('Producto sin stock por el momento');
        return;
      }

      const existing = cart.find((item) => item.product.id === product.id);
      if (!existing && cart.length >= ECOMMERCE_LIMITS.MAX_CART_DISTINCT_ITEMS) {
        showToast(`Máximo ${ECOMMERCE_LIMITS.MAX_CART_DISTINCT_ITEMS} productos distintos por pedido.`);
        return;
      }

      const totalUnitsNow = cart.reduce((acc, item) => acc + item.quantity, 0);
      const remainingOrderUnits = ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER - totalUnitsNow;
      if (remainingOrderUnits <= 0) {
        showToast(`Límite máximo de ${ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER} unidades por pedido alcanzado.`);
        return;
      }

      const currentQty = existing ? existing.quantity : 0;
      const maxForProduct = Math.min(product.stock, ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM);
      const remainingProductUnits = maxForProduct - currentQty;

      if (remainingProductUnits <= 0) {
        const reason =
          product.stock < ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM
            ? `Solo quedan ${product.stock} unidades disponibles de "${product.name}".`
            : `Máximo ${ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM} unidades por producto.`;
        showToast(reason);
        return;
      }

      const addable = Math.min(quantity, remainingProductUnits, remainingOrderUnits);
      const nextQty = currentQty + addable;

      setCart((prev) => {
        const found = prev.find((item) => item.product.id === product.id);
        if (found) {
          return prev.map((item) =>
            item.product.id === product.id ? { product, quantity: nextQty } : item
          );
        }
        return [...prev, { product, quantity: addable }];
      });

      if (addable < quantity) {
        showToast(`Se agregaron ${addable} unidad(es) de "${product.name}" (tope alcanzado).`);
      } else {
        showToast(`"${product.name}" agregado al carrito`);
      }
    },
    [cart, showToast]
  );

  const updateQuantity = useCallback(
    (productId: number, rawQuantity: number) => {
      const quantity = Math.floor(Number(rawQuantity));
      if (!Number.isFinite(quantity)) return;

      if (quantity <= 0) {
        setCart((prev) => prev.filter((item) => item.product.id !== productId));
        return;
      }

      const target = cart.find((item) => item.product.id === productId);
      if (!target) return;

      const otherUnits = cart
        .filter((item) => item.product.id !== productId)
        .reduce((acc, item) => acc + item.quantity, 0);
      const maxAllowedByOrder = ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER - otherUnits;
      const maxAllowedByProduct = Math.min(target.product.stock, ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM);
      const safeQty = Math.min(quantity, maxAllowedByProduct, maxAllowedByOrder);

      if (safeQty < quantity) {
        if (quantity > maxAllowedByOrder) {
          showToast(`Límite máximo de ${ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER} unidades por pedido.`);
        } else if (target.product.stock < ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM) {
          showToast(`Stock disponible: ${target.product.stock} unidad(es).`);
        } else {
          showToast(`Máximo ${ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM} unidades por producto.`);
        }
      }

      setCart((prev) =>
        prev.map((item) => (item.product.id === productId ? { ...item, quantity: safeQty } : item))
      );
    },
    [cart, showToast]
  );

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartWarnings([]);
  }, []);

  const clearCartWarnings = useCallback(() => setCartWarnings([]), []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          showToast('Quitado de favoritos');
          return prev.filter((p) => p.id !== product.id);
        }
        showToast('Guardado en favoritos');
        return [product, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlist.some((p) => p.id === productId),
    [wishlist]
  );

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
        themeConfig,
        catalogVersion,
        isCartOpen,
        isWishlistOpen,
        isSearchOpen,
        toast,
        cartWarnings,
        setCartOpen,
        setWishlistOpen,
        setSearchOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        syncCartWithServer,
        clearCartWarnings,
        toggleWishlist,
        isWishlisted,
        ...totals,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed right-4 left-4 z-50 mx-auto max-w-sm rounded-full border border-[var(--brand-accent)]/40 bg-[var(--brand-secondary-dark)] px-5 py-3 text-center text-xs font-semibold text-white shadow-xl sm:left-auto sm:right-5 sm:max-w-md sm:text-sm ${
            totals.cartCount > 0 ? 'bottom-20 sm:bottom-20' : 'bottom-5'
          }`}
        >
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
