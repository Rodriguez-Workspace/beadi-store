import { Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { resolveAssetUrl } from '../lib/api';
import { beadSizeLabel, formatPEN } from '../lib/format';
import { ECOMMERCE_LIMITS } from '../lib/validation';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const {
    cart,
    cartCount,
    addToCart,
    updateQuantity,
    toggleWishlist,
    isWishlisted,
    settings,
  } = useStore();
  const liked = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  const inCartQty = cart.find((item) => item.product.id === product.id)?.quantity || 0;
  const maxForItem = Math.min(product.stock, ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM);
  const canIncrement =
    inCartQty < maxForItem && cartCount < ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER;

  return (
    <article className="group flex flex-col rounded-2xl bg-white p-2 shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-2xl sm:rounded-[26px] sm:p-2.5 sm:shadow-lg">
      <div
        className="relative aspect-square overflow-hidden rounded-xl sm:rounded-[20px]"
        style={{
          background: 'linear-gradient(to bottom, var(--brand-frame-from), var(--brand-frame-to))',
        }}
      >
        {product.discountPercent > 0 && (
          <span className="absolute top-2 left-2 z-10 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[var(--brand-secondary)] shadow sm:top-2.5 sm:left-2.5 sm:px-2.5 sm:py-1 sm:text-[11px]">
            {product.discountPercent}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={liked ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[var(--brand-primary)] shadow transition hover:scale-110 sm:top-2.5 sm:right-2.5 sm:h-8 sm:w-8"
        >
          <Heart
            className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${liked ? 'fill-[var(--brand-primary)]' : ''}`}
          />
        </button>

        <Link to={`/producto/${product.slug}`} className="block h-full w-full">
          <img
            src={resolveAssetUrl(product.imageUrl)}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
            <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--brand-primary-dark)] sm:px-3 sm:text-xs">
              Agotado
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col items-center px-1 pt-2.5 pb-1 text-center sm:px-2 sm:pt-3">
        <span className="mb-1 rounded-full bg-[var(--brand-bg)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--brand-secondary)] sm:px-2.5 sm:text-[10px]">
          Hama {beadSizeLabel(product.beadSize)}
        </span>

        <Link
          to={`/producto/${product.slug}`}
          className="line-clamp-2 min-h-[2rem] text-xs font-bold leading-snug text-[var(--brand-ink)] transition hover:text-[var(--brand-primary)] sm:min-h-[2.25rem] sm:text-sm"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <span className="text-sm font-extrabold text-[var(--brand-primary)] sm:text-base">
            {formatPEN(product.finalPrice, settings.currency_symbol)}
          </span>
          {product.discountPercent > 0 && (
            <span className="text-[11px] font-medium text-neutral-400 line-through sm:text-xs">
              {formatPEN(product.price, settings.currency_symbol)}
            </span>
          )}
        </div>

        {inCartQty > 0 ? (
          <div className="mt-2.5 flex w-full items-center justify-between rounded-full bg-[var(--brand-secondary)] px-1.5 py-1 text-white shadow-sm sm:mt-3 sm:px-2 sm:py-1.5">
            <button
              type="button"
              onClick={() => updateQuantity(product.id, inCartQty - 1)}
              aria-label="Restar unidad"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/30"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-extrabold">
              {inCartQty}
              <span className="hidden sm:inline"> en carrito</span>
            </span>
            <button
              type="button"
              disabled={!canIncrement}
              onClick={() => updateQuantity(product.id, inCartQty + 1)}
              aria-label="Sumar unidad"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--brand-secondary)] px-2.5 py-2 text-xs font-bold text-white transition hover:bg-[var(--brand-secondary-hover)] disabled:cursor-not-allowed disabled:bg-neutral-300 sm:mt-3 sm:px-3"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span>{outOfStock ? 'Sin stock' : 'Agregar'}</span>
          </button>
        )}
      </div>
    </article>
  );
}
