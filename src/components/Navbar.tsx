import { Heart, Menu, Search, ShoppingCart, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../lib/format';

export function Navbar() {
  const {
    cartCount,
    cartTotal,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
    settings,
    themeConfig,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = quickQuery.trim();
    navigate(`/${term ? `?q=${encodeURIComponent(term)}` : ''}#catalogo`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--brand-primary)]/95 backdrop-blur-md shadow-md transition-colors duration-300">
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

          <Link to="/" className="flex items-center gap-2 min-w-0">
            <span className="flex items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-sm">
              <img
                src="/beadi-logo.png"
                alt={settings.store_name}
                className="h-9 w-auto object-contain sm:h-11"
              />
            </span>
          </Link>
        </div>

        {/* Desktop Links orientados a Tienda */}
        <nav className="hidden items-center gap-5 md:flex">
          <a
            href="/#catalogo"
            className="rounded-full bg-[var(--brand-accent)] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-accent-ink)] shadow-xs transition hover:bg-[var(--brand-accent-hover)]"
          >
            Catálogo
          </a>
          <a
            href="/#mas-vendidos"
            className="text-sm font-semibold text-white/95 transition hover:text-[var(--brand-accent)]"
          >
            Más Vendidos
          </a>
          {themeConfig.showGiftFinder && (
            <a
              href="/#regalos"
              className="text-sm font-semibold text-white/95 transition hover:text-[var(--brand-accent)]"
            >
              Regalos
            </a>
          )}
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
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-[var(--brand-accent-ink)] shadow transition hover:scale-105 sm:h-9 sm:w-9 lg:hidden"
            aria-label="Buscar productos"
          >
            <Search className="h-4 w-4 stroke-[2.4]" />
          </button>

          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-[var(--brand-accent-ink)] shadow transition hover:scale-105 sm:h-9 sm:w-9"
            aria-label="Ver favoritos"
          >
            <Heart className="h-4 w-4 stroke-[2.4]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[var(--brand-primary)] sm:h-5 sm:min-w-5 sm:text-[11px]">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 rounded-full bg-[var(--brand-secondary)] px-2.5 py-1.5 text-white shadow ring-1 ring-white/20 transition hover:bg-[var(--brand-secondary-hover)] sm:gap-2 sm:px-3"
            aria-label="Ver carrito"
          >
            <ShoppingCart className="h-4 w-4 text-[var(--brand-accent)]" />
            <span className="text-xs font-extrabold whitespace-nowrap">
              {cartCount > 0 ? (
                formatPEN(cartTotal, settings.currency_symbol)
              ) : (
                <span className="hidden sm:inline">Carrito</span>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-white/15 bg-[var(--brand-primary-hover)] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a
              href="/#catalogo"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-extrabold text-[var(--brand-accent)]"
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
            {themeConfig.showGiftFinder && (
              <a
                href="/#regalos"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-white"
              >
                Buscador de Regalos
              </a>
            )}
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
