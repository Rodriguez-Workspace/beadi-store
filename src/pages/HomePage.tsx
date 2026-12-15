import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Gift,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SnowOverlay } from '../components/SnowOverlay';
import { useStore } from '../context/StoreContext';
import { fetchCollections, fetchProducts } from '../lib/api';
import type { Collection, Product } from '../types';

export function HomePage() {
  const { settings, themeConfig, catalogVersion } = useStore();
  const hasLoadedRef = useRef(false);
  const [searchParams] = useSearchParams();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [giftResults, setGiftResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [bestSellerOffset, setBestSellerOffset] = useState(0);

  // Filtros en tiempo real del Catálogo Principal (#catalogo)
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    if (paramQ) {
      setSearchQuery(paramQ);
      window.setTimeout(() => {
        document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [searchParams]);
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [selectedSize, setSelectedSize] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  // Filtros del Buscador de Regalos (#regalos)
  const [audience, setAudience] = useState('ALL');
  const [budget, setBudget] = useState('ALL');
  const [giftType, setGiftType] = useState('ALL');
  const [giftSize, setGiftSize] = useState('ALL');
  const [searchingGifts, setSearchingGifts] = useState(false);

  useEffect(() => {
    if (!hasLoadedRef.current) {
      setLoading(true);
    }

    let minPrice = '';
    let maxPrice = '';
    if (budget === 'UNDER_20') maxPrice = '20';
    else if (budget === '20_45') {
      minPrice = '20';
      maxPrice = '45';
    } else if (budget === 'OVER_45') {
      minPrice = '45';
    }

    Promise.all([
      fetchProducts(),
      fetchCollections(),
      hasLoadedRef.current
        ? fetchProducts({ audience, productType: giftType, beadSize: giftSize, minPrice, maxPrice })
        : Promise.resolve(null),
    ])
      .then(([products, cols, refreshedGifts]) => {
        setAllProducts(products);
        setCollections(cols);
        setSelectedCollection((prev) =>
          prev !== 'all' && !cols.some((c) => c.slug === prev) ? 'all' : prev
        );
        if (refreshedGifts) {
          setGiftResults(refreshedGifts.slice(0, 4));
        } else {
          setGiftResults(products.filter((p) => p.isFeatured).slice(0, 4));
        }
        hasLoadedRef.current = true;
      })
      .catch((err) => console.error('Error cargando tienda:', err))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogVersion]);

  const bestSellers = useMemo(
    () => allProducts.filter((p) => p.isBestSeller),
    [allProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      if (selectedCollection !== 'all' && p.collectionSlug !== selectedCollection) {
        return false;
      }
      if (selectedSize !== 'ALL' && p.beadSize !== selectedSize) {
        return false;
      }
      if (selectedType !== 'ALL' && p.productType !== selectedType) {
        return false;
      }
      if (onlyOnSale && p.discountPercent <= 0) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.finalPrice - b.finalPrice);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.finalPrice - a.finalPrice);
    }
    if (sortBy === 'discount') {
      return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    }
    return list;
  }, [allProducts, searchQuery, selectedCollection, selectedSize, selectedType, onlyOnSale, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCollection !== 'all' ||
    selectedSize !== 'ALL' ||
    selectedType !== 'ALL' ||
    onlyOnSale ||
    sortBy !== 'featured';

  const clearCatalogFilters = () => {
    setSearchQuery('');
    setSelectedCollection('all');
    setSelectedSize('ALL');
    setSelectedType('ALL');
    setOnlyOnSale(false);
    setSortBy('featured');
  };

  const scrollToCatalog = () => {
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToCatalog();
  };

  const handleGiftSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchingGifts(true);
    try {
      let minPrice = '';
      let maxPrice = '';
      if (budget === 'UNDER_20') maxPrice = '20';
      else if (budget === '20_45') {
        minPrice = '20';
        maxPrice = '45';
      } else if (budget === 'OVER_45') {
        minPrice = '45';
      }

      const data = await fetchProducts({
        audience,
        productType: giftType,
        beadSize: giftSize,
        minPrice,
        maxPrice,
      });
      setGiftResults(data.slice(0, 4));
    } catch (err) {
      console.error(err);
    } finally {
      setSearchingGifts(false);
    }
  };

  const visibleBestSellers =
    bestSellers.length <= 4
      ? bestSellers
      : Array.from(
          { length: 4 },
          (_, i) => bestSellers[(bestSellerOffset + i) % bestSellers.length]
        );

  const shiftBestSellers = (delta: number) => {
    if (bestSellers.length === 0) return;
    setBestSellerOffset((prev) => (prev + delta + bestSellers.length) % bestSellers.length);
  };

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SEGÚN MODO / EVENTO ACTIVO */}
      {themeConfig.isChristmas ? (
        <section className="relative overflow-hidden bg-gradient-to-b from-[#C72518] via-[#B81D13] to-[#9E160D] pt-6 text-white">
          <SnowOverlay />

          {/* Silueta sutil de pinos */}
          <svg
            className="pointer-events-none absolute inset-x-0 bottom-14 h-36 w-full text-[#8B130B]/45"
            preserveAspectRatio="none"
            viewBox="0 0 1200 200"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 200 L40 90 L80 200 L120 70 L165 200 L210 100 L255 200 L300 80 L350 200 L850 200 L895 85 L940 200 L985 75 L1035 200 L1080 95 L1130 200 L1165 80 L1200 200 Z" />
          </svg>

          <div className="relative z-10 mx-auto max-w-6xl px-4 text-center">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FDE6CE] backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#F4A968]" />
              {settings.store_name} · {themeConfig.heroBadgeSuffix}
            </div>

            <h1 className="font-display festive-text-snow text-4xl font-bold tracking-tight text-[#FFE3C2] uppercase sm:text-6xl">
              {themeConfig.heroTitle}
            </h1>

            {/* Santa asomado más compacto para dejar ver el catálogo enseguida */}
            <div className="relative mx-auto -mt-3 max-w-xs sm:-mt-5">
              <img
                src="/hero-santa.jpg"
                alt="Papá Noel navideño beadi con Hama Beads"
                className="mx-auto h-40 w-40 rounded-t-full object-cover shadow-2xl ring-4 ring-[#F4A968]/35 sm:h-48 sm:w-48"
              />
            </div>
          </div>

          {/* Repisa dorada interactiva con buscador rápido y accesos */}
          <div className="relative z-20 -mt-3 bg-[#F4A968] py-3.5 shadow-inner">
            <div
              className="pointer-events-none absolute -top-4 left-0 h-6 w-36 rounded-tr-[36px] bg-white/95 shadow-sm sm:w-64"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-4 right-0 h-6 w-36 rounded-tl-[36px] bg-white/95 shadow-sm sm:w-64"
              aria-hidden="true"
            />

            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2.5 px-4 sm:gap-3">
              <form
                onSubmit={handleHeroSearch}
                className="relative w-full sm:min-w-[240px] sm:max-w-md sm:flex-1"
              >
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  maxLength={80}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={themeConfig.heroSearchPlaceholder}
                  className="w-full rounded-full bg-white py-2.5 pr-4 pl-10 text-xs font-semibold text-[#1E2421] shadow-sm outline-none sm:text-sm"
                />
              </form>

              <a
                href="#catalogo"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#B81D13] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow transition hover:bg-[#8E150D] sm:w-auto"
              >
                Ver Catálogo ({allProducts.length})
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden bg-[#18181B] bg-gradient-to-b from-[#18181B] via-[#141417] to-[#09090B] py-8 text-white sm:py-10">
          <div className="bead-dots-bg pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-200 backdrop-blur-xs">
              <img src="/beadi-icon.png" alt="" className="h-4 w-4 rounded-xs bg-white p-0.5 object-contain" />
              {settings.store_name} · {themeConfig.heroBadgeSuffix}
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white uppercase sm:text-6xl">
              {themeConfig.heroTitle}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-300">
              {themeConfig.heroSubtitle}
            </p>

            <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <form
                onSubmit={handleHeroSearch}
                className="relative w-full sm:min-w-[240px] sm:flex-1"
              >
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  maxLength={80}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={themeConfig.heroSearchPlaceholder}
                  className="w-full rounded-full bg-white py-2.5 pr-4 pl-10 text-xs font-semibold text-[#18181B] shadow-sm outline-none sm:text-sm"
                />
              </form>

              <a
                href="#catalogo"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#18181B] shadow transition hover:bg-neutral-200 sm:w-auto"
              >
                Ver Catálogo ({allProducts.length})
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 2. CATÁLOGO COMPLETO PRINCIPAL DIRECTO EN LA PORTADA */}
      <section
        id="catalogo"
        className={`scroll-mt-20 bg-[var(--brand-bg)] pt-8 text-[var(--brand-ink)] sm:pt-10 ${
          themeConfig.showGiftFinder ? 'pb-8 sm:pb-10' : 'pb-16 sm:pb-20'
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--brand-secondary)]">
                Tienda Online · Compra directa por WhatsApp
              </span>
              <h2 className="font-display text-3xl font-bold text-[var(--brand-primary)] sm:text-4xl">
                {themeConfig.catalogHeading}
              </h2>
            </div>

            <div className="text-xs font-bold text-neutral-600">
              <span>
                Mostrando <strong className="text-[var(--brand-ink)]">{filteredProducts.length}</strong> de{' '}
                {allProducts.length} diseños
              </span>
            </div>
          </div>

          {/* Pills interactivos de Colecciones */}
          <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedCollection('all')}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold shadow-xs transition ${
                selectedCollection === 'all'
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-white text-[var(--brand-ink)] hover:bg-[var(--brand-primary-soft)]'
              }`}
            >
              ✨ Todos ({allProducts.length})
            </button>

            {collections.map((col) => {
              const active = selectedCollection === col.slug;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedCollection(col.slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold shadow-xs transition ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-white text-[var(--brand-ink)] hover:bg-[var(--brand-primary-soft)]'
                  }`}
                >
                  {col.icon} {col.name} ({col.productCount})
                </button>
              );
            })}
          </div>

          {/* Barra compacta de filtros */}
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-white p-3 shadow-xs sm:mb-7 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5 sm:p-3.5">
            <div className="col-span-2 flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--brand-secondary)] sm:col-span-1">
              <SlidersHorizontal className="h-4 w-4" />
              Filtrar:
            </div>

            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full rounded-full border border-neutral-200 bg-[var(--brand-bg)] px-3 py-2 text-xs font-semibold outline-none sm:w-auto sm:px-3.5 sm:py-1.5"
            >
              <option value="ALL">Tamaño: Todos</option>
              <option value="MINI">Mini 2.6mm</option>
              <option value="MIDI">Midi 5mm</option>
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-full border border-neutral-200 bg-[var(--brand-bg)] px-3 py-2 text-xs font-semibold outline-none sm:w-auto sm:px-3.5 sm:py-1.5"
            >
              <option value="ALL">Tipo: Todos</option>
              <option value="FIGURE">Figura Terminada</option>
              <option value="DIY_KIT">Kit DIY</option>
              <option value="PACK">{themeConfig.packLabel}</option>
            </select>

            <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-[var(--brand-bg)] px-3 py-2 text-xs font-semibold sm:w-auto sm:px-3.5 sm:py-1.5">
              <input
                type="checkbox"
                checked={onlyOnSale}
                onChange={(e) => setOnlyOnSale(e.target.checked)}
                className="accent-[var(--brand-primary)]"
              />
              Solo ofertas
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-full border border-neutral-200 bg-[var(--brand-bg)] px-3 py-2 text-xs font-semibold outline-none sm:ml-auto sm:w-auto sm:px-3.5 sm:py-1.5"
            >
              <option value="featured">Orden destacado</option>
              <option value="price_asc">Menor precio (S/)</option>
              <option value="price_desc">Mayor precio (S/)</option>
              <option value="discount">Mayor descuento</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearCatalogFilters}
                className="col-span-2 inline-flex items-center justify-center gap-1 rounded-full bg-[var(--brand-primary-soft)] px-3 py-2 text-xs font-bold text-[var(--brand-primary)] transition hover:opacity-80 sm:col-span-1 sm:py-1.5"
              >
                <X className="h-3.5 w-3.5" />
                Limpiar
              </button>
            )}
          </div>

          {/* Grilla principal de productos */}
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl bg-white sm:h-80 sm:rounded-[26px]" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            allProducts.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center shadow-xs sm:p-12">
                <p className="text-lg font-bold text-[var(--brand-ink)]">
                  {themeConfig.emptyCatalogTitle}
                </p>
                <p className="mt-1 text-sm text-neutral-600">{themeConfig.emptyCatalogSubtitle}</p>
              </div>
            ) : (
              <div className="rounded-3xl bg-white p-8 text-center shadow-xs sm:p-12">
                <p className="text-lg font-bold text-[var(--brand-ink)]">
                  No hay diseños que coincidan con esos filtros
                </p>
                <p className="mt-1 text-sm text-neutral-600">{themeConfig.emptyFilterSubtitle}</p>
                <button
                  type="button"
                  onClick={clearCatalogFilters}
                  className="mt-5 rounded-full bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-bold text-white"
                >
                  Mostrar todo el catálogo
                </button>
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. MÁS VENDIDOS (BEST SELLERS) */}
      {visibleBestSellers.length > 0 && (
        <section
          id="mas-vendidos"
          className={`scroll-mt-20 ${themeConfig.isChristmas ? 'snow-dots-bg' : 'bead-dots-bg'} bg-[var(--brand-secondary)] py-12 text-white sm:py-14`}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-wide sm:text-4xl">
                  Más Vendidos
                </h2>
                <p className="mt-1 text-sm text-white/80">{themeConfig.bestSellersSubtitle}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftBestSellers(-1)}
                  aria-label="Anterior"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[var(--brand-secondary)] shadow transition hover:bg-[var(--brand-accent)] hover:text-[var(--brand-accent-ink)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftBestSellers(1)}
                  aria-label="Siguiente"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[var(--brand-secondary)] shadow transition hover:bg-[var(--brand-accent)] hover:text-[var(--brand-accent-ink)]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {visibleBestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. ENCUENTRA EL REGALO PERFECTO + SUGERENCIAS CURADAS (solo en modos festivos / regalo) */}
      {themeConfig.showGiftFinder && (
        <section id="regalos" className="scroll-mt-20 bg-[var(--brand-bg)] py-12 pb-20 sm:py-14 sm:pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-[32px] bg-[var(--brand-primary)] px-5 pt-10 pb-8 text-white shadow-2xl sm:px-8">
              {themeConfig.isChristmas && (
                <div
                  className="pointer-events-none absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-white/90 via-white/40 to-white/90"
                  aria-hidden="true"
                />
              )}

              <div className="text-center">
                <h2 className="font-display text-3xl font-bold sm:text-4xl">
                  Encuentra el Regalo Perfecto
                </h2>
                <p className="mx-auto mt-1.5 max-w-xl text-sm text-white/85">
                  ¿No sabes qué elegir? Filtra por presupuesto en Soles y te recomendamos los mejores
                  detalles.
                </p>
              </div>

              <form
                onSubmit={handleGiftSearch}
                className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--brand-accent-soft)]">
                    ¿Para quién compras?
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-ink)] outline-none"
                  >
                    <option value="ALL">Para todos</option>
                    <option value="KIDS">Niños y Fans</option>
                    <option value="ADULTS">Adultos y Hogar</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--brand-accent-soft)]">
                    Presupuesto en Soles
                  </label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-ink)] outline-none"
                  >
                    <option value="ALL">Cualquier precio</option>
                    <option value="UNDER_20">Hasta S/ 20.00</option>
                    <option value="20_45">S/ 20.00 – S/ 45.00</option>
                    <option value="OVER_45">Más de S/ 45.00</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--brand-accent-soft)]">
                    Tipo de producto
                  </label>
                  <select
                    value={giftType}
                    onChange={(e) => setGiftType(e.target.value)}
                    className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-ink)] outline-none"
                  >
                    <option value="ALL">Todos los tipos</option>
                    <option value="FIGURE">Figura Terminada</option>
                    <option value="DIY_KIT">Kit DIY para Armar</option>
                    <option value="PACK">{themeConfig.packLabel}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--brand-accent-soft)]">
                    Tamaño de cuenta
                  </label>
                  <select
                    value={giftSize}
                    onChange={(e) => setGiftSize(e.target.value)}
                    className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-ink)] outline-none"
                  >
                    <option value="ALL">Mini y Midi</option>
                    <option value="MINI">Mini 2.6mm (Llaveros)</option>
                    <option value="MIDI">Midi 5mm (Adornos)</option>
                  </select>
                </div>

                <div className="mt-2 flex justify-center sm:col-span-2 lg:col-span-4">
                  <button
                    type="submit"
                    disabled={searchingGifts}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-8 py-3 text-sm font-extrabold text-[var(--brand-accent-ink)] shadow-lg transition hover:bg-[var(--brand-accent-hover)]"
                  >
                    <Gift className="h-4 w-4" />
                    {searchingGifts ? 'Buscando...' : 'Recomendar Regalos'}
                  </button>
                </div>
              </form>

              <div
                className={`${themeConfig.isChristmas ? 'snow-dots-bg' : 'bead-dots-bg border border-white/10'} mt-8 rounded-[24px] bg-[var(--brand-secondary)] p-5 sm:p-6`}
              >
                <h3 className="mb-5 text-center font-display text-2xl font-bold text-white">
                  Sugerencias para Ti
                </h3>

                {giftResults.length === 0 ? (
                  <div className="rounded-2xl bg-white/10 p-6 text-center text-sm text-white">
                    No encontramos coincidencias exactas con esos filtros.{' '}
                    <button
                      type="button"
                      onClick={scrollToCatalog}
                      className="font-bold text-[var(--brand-accent)] underline"
                    >
                      Ver todo el catálogo
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                    {giftResults.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
