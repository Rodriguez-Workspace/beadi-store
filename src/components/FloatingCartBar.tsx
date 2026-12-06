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
    <div className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-3 rounded-full border border-[#F4A968]/50 bg-[#1E3A28]/95 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md sm:px-5">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4A968] text-[#6E120A]">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-white/80">
              {cartCount} {cartCount === 1 ? 'producto' : 'productos'} en tu carrito
            </p>
            <p className="text-sm font-extrabold text-white">
              Total: {formatPEN(cartTotal, settings.currency_symbol)}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="hidden rounded-full bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/25 sm:inline-block"
          >
            Ver carrito
          </button>

          <Link
            to="/checkout"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow transition hover:bg-[#1EB956] sm:px-5 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Pedir por WhatsApp</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
