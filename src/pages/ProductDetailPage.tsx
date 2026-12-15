import { ArrowLeft, Heart, MessageCircle, Minus, Plus, Ruler, ShoppingBag, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { fetchProductBySlug, resolveAssetUrl } from '../lib/api';
import {
  audienceLabel,
  beadSizeLabel,
  buildDirectWhatsappUrl,
  formatPEN,
  productTypeLabel,
} from '../lib/format';
import { ECOMMERCE_LIMITS } from '../lib/validation';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    cart,
    cartCount,
    catalogVersion,
    addToCart,
    toggleWishlist,
    isWishlisted,
    settings,
    themeConfig,
  } = useStore();
  const lastSlugRef = useRef<string | undefined>(undefined);
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    const isSlugChange = lastSlugRef.current !== slug;
    lastSlugRef.current = slug;

    if (isSlugChange) {
      setLoading(true);
      setError('');
      setQuantity(1);
    }

    fetchProductBySlug(slug)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related);
        setError('');
      })
      .catch((err) => {
        setProduct(null);
        setRelated([]);
        setError(err.message || 'Producto no encontrado.');
      })
      .finally(() => setLoading(false));
  }, [slug, catalogVersion]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-[var(--brand-primary)]">Producto no encontrado</h1>
        <p className="mt-2 text-sm text-neutral-600">{error}</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-[var(--brand-secondary)] px-6 py-3 text-sm font-bold text-white"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const liked = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const inCartQty = cart.find((c) => c.product.id === product.id)?.quantity || 0;
  const maxPerProduct = Math.min(product.stock, ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM);
  const remainingForProduct = Math.max(0, maxPerProduct - inCartQty);
  const remainingOrderUnits = Math.max(0, ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER - cartCount);
  const maxAddable = Math.min(remainingForProduct, remainingOrderUnits);

  const safeQty = outOfStock || maxAddable === 0 ? 1 : Math.min(quantity, maxAddable);

  const directWhatsappUrl = buildDirectWhatsappUrl(
    settings.whatsapp_number,
    `¡Hola ${settings.store_name}! Me interesa pedir ${safeQty}x "${product.name}" (${beadSizeLabel(product.beadSize)}) por ${formatPEN(product.finalPrice * safeQty, settings.currency_symbol)}.`
  );

  return (
    <div className="bg-[var(--brand-bg)] py-8 pb-24 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-secondary)] hover:text-[var(--brand-primary)] sm:mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        <div className="grid gap-6 rounded-3xl bg-white p-4 shadow-lg sm:gap-8 sm:rounded-[32px] sm:p-6 md:grid-cols-2 md:p-10">
          {/* Imagen */}
          <div
            className="relative aspect-square overflow-hidden rounded-[24px]"
            style={{
              background: 'linear-gradient(to bottom, var(--brand-frame-from), var(--brand-frame-to))',
            }}
          >
            {product.discountPercent > 0 && (
              <span className="absolute top-4 left-4 z-10 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[var(--brand-secondary)] shadow">
                {product.discountPercent}% OFF
              </span>
            )}
            <img
              src={resolveAssetUrl(product.imageUrl)}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--brand-secondary-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-secondary)]">
                  {product.collectionName}
                </span>
                <span className="rounded-full bg-[var(--brand-bg)] px-3 py-1 text-xs font-bold text-[var(--brand-primary)]">
                  {productTypeLabel(product.productType, themeConfig.isChristmas)}
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-[var(--brand-ink)] sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[var(--brand-primary)]">
                  {formatPEN(product.finalPrice, settings.currency_symbol)}
                </span>
                {product.discountPercent > 0 && (
                  <span className="text-lg font-medium text-neutral-400 line-through">
                    {formatPEN(product.price, settings.currency_symbol)}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-neutral-700">{product.description}</p>

              {/* Especificaciones Hama Beads */}
              <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-[var(--brand-bg)] p-4 text-xs">
                <div>
                  <span className="block font-semibold text-neutral-500">Tamaño de cuenta</span>
                  <span className="font-bold text-[var(--brand-ink)]">
                    Hama {beadSizeLabel(product.beadSize)}
                  </span>
                </div>
                <div>
                  <span className="block font-semibold text-neutral-500">Ideal para</span>
                  <span className="font-bold text-[var(--brand-ink)]">
                    {audienceLabel(product.giftAudience)}
                  </span>
                </div>
                {product.dimensions && (
                  <div>
                    <span className="flex items-center gap-1 font-semibold text-neutral-500">
                      <Ruler className="h-3.5 w-3.5" /> Dimensiones
                    </span>
                    <span className="font-bold text-[var(--brand-ink)]">{product.dimensions}</span>
                  </div>
                )}
                <div>
                  <span className="flex items-center gap-1 font-semibold text-neutral-500">
                    <Sparkles className="h-3.5 w-3.5" /> Disponibilidad
                  </span>
                  <span
                    className={`font-bold ${
                      outOfStock ? 'text-[#B81D13]' : 'text-[var(--brand-secondary)]'
                    }`}
                  >
                    {outOfStock ? 'Agotado' : `${product.stock} unidad(es)`}
                  </span>
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="mt-6 space-y-3 sm:mt-8">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-[var(--brand-bg)] px-3 py-2">
                  <button
                    type="button"
                    disabled={safeQty <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{safeQty}</span>
                  <button
                    type="button"
                    disabled={outOfStock || safeQty >= maxAddable}
                    onClick={() => setQuantity((q) => Math.min(maxAddable, q + 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Favorito"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-[var(--brand-primary)] transition hover:bg-[var(--brand-bg)] sm:order-last sm:h-12 sm:w-12"
                >
                  <Heart
                    className={`h-5 w-5 ${liked ? 'fill-[var(--brand-primary)]' : ''}`}
                  />
                </button>

                <button
                  type="button"
                  disabled={outOfStock || maxAddable <= 0}
                  onClick={() => addToCart(product, safeQty)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[var(--brand-primary-hover)] disabled:bg-neutral-300 sm:w-auto sm:flex-1"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {outOfStock
                    ? 'Sin stock'
                    : maxAddable <= 0
                      ? 'Tope alcanzado en carrito'
                      : 'Agregar al Carrito'}
                </button>
              </div>

              {!outOfStock && (
                <p className="text-xs text-neutral-500">
                  Máximo {ECOMMERCE_LIMITS.MAX_QTY_PER_ITEM} unidades por producto (stock actual:{' '}
                  {product.stock}).{inCartQty > 0 ? ` Ya tienes ${inCartQty} en tu carrito.` : ''}
                </p>
              )}

              {!outOfStock && (
                <a
                  href={directWhatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-extrabold text-white shadow transition hover:bg-[#1EB956]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Consultar o pedir este diseño por WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Relacionados */}
        {related.length > 0 && (
          <section className="mt-12 sm:mt-14">
            <h2 className="mb-5 font-display text-2xl font-bold text-[var(--brand-secondary)] sm:mb-6 sm:text-3xl">
              También te puede encantar
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
