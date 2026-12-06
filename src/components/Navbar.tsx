import { Heart, Menu, Search, ShoppingCart, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function Navbar() {
  const { cartCount, wishlist, setCartOpen, setWishlistOpen, setSearchOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  const navLinks = [
    { label: 'Inicio', to: '/' },
    { label: 'Tienda', to: '/tienda' },
    { label: 'Colecciones', to: '/#colecciones' },
    { label: 'Regalos', to: '/#regalos' },
    { label: 'Contacto', to: '/#contacto' },
  ];

  return (
    <header
      className={`${
        isHome
          ? 'absolute top-0 left-0 right-0 z-30 bg-transparent'
          : 'sticky top-0 z-30 bg-[#B81D13] shadow-md'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) =>
            link.to.includes('#') ? (
              <a
                key={link.label}
                href={link.to}
                className="text-sm font-medium text-white/95 transition hover:text-[#F4A968]"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium text-white/95 transition hover:text-[#F4A968]"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white md:hidden"
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Logo central beadi */}
        <Link to="/" className="flex items-center gap-2 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4A968] text-[#9E190E] shadow">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="leading-none">
            <span className="font-display text-2xl font-bold tracking-wider lowercase">beadi</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FDE6CE]">
              Hama Beads
            </span>
          </div>
        </Link>

        {/* Action circles matching reference */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4A968] text-[#8E170D] shadow transition hover:scale-105"
            aria-label="Buscar productos"
          >
            <Search className="h-4 w-4 stroke-[2.4]" />
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#F4A968] text-[#8E170D] shadow transition hover:scale-105"
            aria-label="Ver carrito"
          >
            <ShoppingCart className="h-4 w-4 stroke-[2.4]" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2E5339] px-1 text-[11px] font-bold text-white ring-2 ring-[#B81D13]">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#F4A968] text-[#8E170D] shadow transition hover:scale-105"
            aria-label="Ver favoritos"
          >
            <Heart className="h-4 w-4 stroke-[2.4]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-[#B81D13]">
                {wishlist.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-white/15 bg-[#9E190E] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) =>
              link.to.includes('#') ? (
                <a
                  key={link.label}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-white"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-white"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
