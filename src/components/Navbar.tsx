import { Heart, Menu, Search, ShoppingCart, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../lib/format';

export function Navbar() {
  const { cartCount, cartTotal, wishlist, setCartOpen, setWishlistOpen, setSearchOpen, settings } =
    useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = quickQuery.trim();
    navigate(`/tienda${term ? `?q=${encodeURIComponent(term)}` : ''}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#B81D13]/95 backdrop-blur-md shadow-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        {/* Logo beadi */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white md:hidden"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2 text-white min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4A968] text-[#9E190E] shadow sm:h-9 sm:w-9">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="leading-none">
              <span className="font-display text-xl font-bold tracking-wider lowercase sm:text-2xl">
                {settings.store_name}
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FDE6CE]">
                Hama Beads
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Links orientados a Tienda */}
        <nav className="hidden items-center gap-5 md:flex">
          <a
            href="/#catalogo"
            className="rounded-full bg-[#F4A968] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#6E120A] shadow-xs transition hover:bg-[#f7b982]"
          >
            Catálogo
          </a>
          <a
            href="/#mas-vendidos"
            className="text-sm font-semibold text-white/95 transition hover:text-[#F4A968]"
          >
            Más Vendidos
          </a>
          <Link
            to="/tienda?onSale=true"
            className="text-sm font-semibold text-white/95 transition hover:text-[#F4A968]"
          >
            Ofertas
          </Link>
          <a
            href="/#regalos"
            className="text-sm font-semibold text-white/95 transition hover:text-[#F4A968]"
          >
            Regalos
          </a>
        </nav>

        {/* Buscador inline desktop + Acciones */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <form onSubmit={handleQuickSearch} className="relative hidden lg:block">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              maxLength={80}
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Buscar diseño..."
              className="w-44 rounded-full bg-white/95 py-1.5 pr-3 pl-8 text-xs font-medium text-[#1E2421] outline-none placeholder:text-neutral-500 focus:w-56 transition-all"
            />
          </form>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4A968] text-[#8E170D] shadow transition hover:scale-105 sm:h-9 sm:w-9 lg:hidden"
            aria-label="Buscar productos"
          >
            <Search className="h-4 w-4 stroke-[2.4]" />
          </button>

          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#F4A968] text-[#8E170D] shadow transition hover:scale-105 sm:h-9 sm:w-9"
            aria-label="Ver favoritos"
          >
            <Heart className="h-4 w-4 stroke-[2.4]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#B81D13] sm:h-5 sm:min-w-5 sm:text-[11px]">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 rounded-full bg-[#2E5339] px-2.5 py-1.5 text-white shadow ring-1 ring-white/20 transition hover:bg-[#23412C] sm:gap-2 sm:px-3"
            aria-label="Ver carrito"
          >
            <ShoppingCart className="h-4 w-4 text-[#F4A968]" />
            <span className="text-xs font-extrabold whitespace-nowrap">
              {cartCount > 0 ? (
                <>
                  <span className="hidden sm:inline">
                    {formatPEN(cartTotal, settings.currency_symbol)} ·{' '}
                  </span>
                  {cartCount}
                </>
              ) : (
                <span className="hidden sm:inline">Carrito</span>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-white/15 bg-[#9E190E] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a
              href="/#catalogo"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-extrabold text-[#F4A968]"
            >
              Catálogo Completo
            </a>
            <a
              href="/#mas-vendidos"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold text-white"
            >
              Más Vendidos
            </a>
            <Link
              to="/tienda?onSale=true"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold text-white"
            >
              Ofertas Navideñas
            </Link>
            <a
              href="/#regalos"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold text-white"
            >
              Buscador de Regalos
            </a>
            <a
              href="/#contacto"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold text-white"
            >
              Contacto WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
