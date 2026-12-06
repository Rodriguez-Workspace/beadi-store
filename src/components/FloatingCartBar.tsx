import { ArrowRight, MessageCircle, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../lib/format';

export function FloatingCartBar() {
  const { cartCount, cartTotal, isCartOpen, setCartOpen, settings } = useStore();
  const location = useLocation();

  if (cartCount <= 0 || isCartOpen || location.pathname === '/checkout') {
    return null;
  }

  return (
    <div className="fixed right-3 bottom-3 left-3 z-40 mx-auto max-w-2xl sm:right-4 sm:bottom-4 sm:left-4">
      <div className="flex items-center justify-between gap-2 rounded-full border border-[#F4A968]/50 bg-[#1E3A28]/95 px-3 py-2 text-white shadow-2xl backdrop-blur-md sm:gap-3 sm:px-5 sm:py-2.5">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex min-w-0 items-center gap-2 text-left sm:gap-2.5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4A968] text-[#6E120A] sm:h-9 sm:w-9">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-white/80 sm:text-xs">
              {cartCount} {cartCount === 1 ? 'producto' : 'productos'}
            </p>
            <p className="truncate text-xs font-extrabold text-white sm:text-sm">
              Total: {formatPEN(cartTotal, settings.currency_symbol)}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="hidden rounded-full bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/25 sm:inline-block"
          >
            Ver carrito
          </button>

          <Link
            to="/checkout"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:bg-[#1EB956] sm:px-5 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">Pedir</span>
            <span className="hidden sm:inline">Pedir por WhatsApp</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
