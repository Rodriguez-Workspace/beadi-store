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
    <article className="group flex flex-col rounded-[26px] bg-white p-2.5 shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-2xl">
      {/* Inner crimson frame matching reference */}
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-gradient-to-b from-[#CA2B1B] to-[#9E180D]">
        {product.discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#2E5339] shadow">
            {product.discountPercent}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={liked ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#B81D13] shadow transition hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-[#B81D13]' : ''}`} />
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
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-[#9E180D]">
              Agotado
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col items-center px-2 pt-3 pb-1 text-center">
        <span className="mb-1 rounded-full bg-[#F4F1EC] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2E5339]">
          Hama {beadSizeLabel(product.beadSize)}
        </span>

        <Link
          to={`/producto/${product.slug}`}
          className="line-clamp-1 text-sm font-bold text-[#1E2421] transition hover:text-[#B81D13]"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex items-center justify-center gap-2">
          <span className="text-base font-extrabold text-[#B81D13]">
            {formatPEN(product.finalPrice, settings.currency_symbol)}
          </span>
          {product.discountPercent > 0 && (
            <span className="text-xs font-medium text-neutral-400 line-through">
              {formatPEN(product.price, settings.currency_symbol)}
            </span>
          )}
        </div>

        {inCartQty > 0 ? (
          <div className="mt-3 flex w-full items-center justify-between rounded-full bg-[#2E5339] px-2 py-1.5 text-white shadow-sm">
            <button
              type="button"
              onClick={() => updateQuantity(product.id, inCartQty - 1)}
              aria-label="Restar unidad"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/30"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-extrabold">{inCartQty} en carrito</span>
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
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2E5339] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#23412C] disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? 'Sin stock' : 'Agregar'}
          </button>
        )}
      </div>
    </article>
  );
}
