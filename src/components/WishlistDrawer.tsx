import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { resolveAssetUrl } from '../lib/api';
import { formatPEN } from '../lib/format';

export function WishlistDrawer() {
  const { wishlist, isWishlistOpen, setWishlistOpen, toggleWishlist, addToCart, settings } =
    useStore();

  if (!isWishlistOpen) return null;

  return (
    <div
      onClick={() => setWishlistOpen(false)}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full max-w-md flex-col bg-[var(--brand-bg)] shadow-2xl"
      >
        <div className="flex items-center justify-between bg-[var(--brand-secondary)] px-4 py-3.5 text-white sm:px-5 sm:py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 fill-[var(--brand-accent)] text-[var(--brand-accent)]" />
            <h2 className="font-display text-xl tracking-wide uppercase">Tus Favoritos</h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            className="rounded-full bg-white/15 p-1.5 transition hover:bg-white/25"
            aria-label="Cerrar favoritos"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {wishlist.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Heart className="mb-3 h-12 w-12 text-[var(--brand-primary)]/40" />
              <p className="font-bold text-[var(--brand-ink)]">Aún no guardaste favoritos</p>
              <p className="mt-1 text-sm text-neutral-600">
                Toca el corazón en cualquier diseño de Hama Beads para guardarlo aquí.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {wishlist.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xs"
                >
                  <img
                    src={resolveAssetUrl(product.imageUrl)}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-[var(--brand-primary)] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/producto/${product.slug}`}
                      onClick={() => setWishlistOpen(false)}
                      className="block truncate text-sm font-bold text-[var(--brand-ink)] hover:text-[var(--brand-primary)]"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm font-extrabold text-[var(--brand-primary)]">
                      {formatPEN(product.finalPrice, settings.currency_symbol)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => addToCart(product, 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand-secondary)] text-white hover:bg-[var(--brand-secondary-hover)]"
                      aria-label="Agregar al carrito"
                    >
                      <ShoppingBag className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 hover:text-[var(--brand-primary)]"
                      aria-label="Quitar de favoritos"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
