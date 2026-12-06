import { ArrowLeft, ArrowRight, Gift, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SnowOverlay } from '../components/SnowOverlay';
import { useStore } from '../context/StoreContext';
import { fetchCollections, fetchProducts, resolveAssetUrl } from '../lib/api';
import type { Collection, Product } from '../types';

export function HomePage() {
  const { settings } = useStore();
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [giftResults, setGiftResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [bestSellerOffset, setBestSellerOffset] = useState(0);

  // Filtros del Buscador de Regalos
  const [audience, setAudience] = useState('ALL');
  const [budget, setBudget] = useState('ALL');
  const [productType, setProductType] = useState('ALL');
  const [beadSize, setBeadSize] = useState('ALL');
  const [searchingGifts, setSearchingGifts] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchProducts({ bestSeller: true }),
      fetchCollections(),
      fetchProducts({ featured: true }),
    ])
      .then(([best, cols, featured]) => {
        setBestSellers(best);
        setCollections(cols);
        setGiftResults(featured.slice(0, 4));
      })
      .catch((err) => console.error('Error cargando inicio:', err))
      .finally(() => setLoading(false));
  }, []);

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
        productType,
        beadSize,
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
      : Array.from({ length: 4 }, (_, i) => bestSellers[(bestSellerOffset + i) % bestSellers.length]);

  const shiftBestSellers = (delta: number) => {
    if (bestSellers.length === 0) return;
    setBestSellerOffset((prev) => (prev + delta + bestSellers.length) % bestSellers.length);
  };

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO NAVIDEÑO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#C72518] via-[#B81D13] to-[#9E160D] pt-24 text-white">
        <SnowOverlay />

        {/* Silueta sutil de pinos al fondo */}
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-14 h-44 w-full text-[#8B130B]/45"
          preserveAspectRatio="none"
          viewBox="0 0 1200 200"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 200 L40 90 L80 200 L120 70 L165 200 L210 100 L255 200 L300 80 L350 200 L850 200 L895 85 L940 200 L985 75 L1035 200 L1080 95 L1130 200 L1165 80 L1200 200 Z" />
        </svg>

        <div className="relative z-10 mx-auto max-w-6xl px-4 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#FDE6CE] backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#F4A968]" />
            {settings.store_name} · Hama Beads Navideños
          </div>

          <h1 className="font-display festive-text-snow text-5xl font-bold tracking-tight text-[#FFE3C2] uppercase sm:text-7xl md:text-8xl">
            FELIZ
            <span className="block -mt-1 sm:-mt-3">NAVIDAD</span>
          </h1>

          {/* Santa asomado sobre la repisa dorada */}
          <div className="relative mx-auto -mt-8 max-w-md sm:-mt-14">
            <img
              src={resolveAssetUrl('/uploads/seed/hero-santa.jpg')}
              alt="Papá Noel navideño beadi con Hama Beads"
              className="mx-auto h-64 w-64 rounded-t-full object-cover shadow-2xl ring-4 ring-[#F4A968]/30 sm:h-80 sm:w-80"
            />
          </div>
        </div>

        {/* Repisa dorada con nieve lateral igual a la referencia */}
        <div className="relative z-20 -mt-3 bg-[#F4A968] py-4 shadow-inner">
          {/* Montículos de nieve izquierda y derecha */}
          <div
            className="pointer-events-none absolute -top-5 left-0 h-8 w-44 rounded-tr-[40px] bg-white/95 shadow-sm sm:w-72"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-5 right-0 h-8 w-44 rounded-tl-[40px] bg-white/95 shadow-sm sm:w-72"
            aria-hidden="true"
          />
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-4 px-4 text-center">
            <p className="text-sm font-bold text-[#6E120A] sm:text-base">
              Adornos, llaveros y kits DIY hechos a mano en Soles ({settings.currency_symbol})
            </p>
            <Link
              to="/tienda"
              className="rounded-full bg-[#B81D13] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow transition hover:bg-[#8E150D]"
            >
              Ver Catálogo
            </Link>
          </div>
        </div>
      </section>

      {/* 2. MÁS VENDIDOS (BEST SELLERS) */}
      <section className="snow-dots-bg bg-[#2E5339] py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-wide sm:text-4xl">
                Más Vendidos
              </h2>
              <p className="mt-1 text-sm text-white/80">
                Los favoritos en Hama Beads para tu árbol y regalos navideños
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftBestSellers(-1)}
                aria-label="Anterior"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2E5339] shadow transition hover:bg-[#F4A968] hover:text-[#8E150D]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftBestSellers(1)}
                aria-label="Siguiente"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2E5339] shadow transition hover:bg-[#F4A968] hover:text-[#8E150D]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-[26px] bg-white/15" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visibleBestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. EXPLORA NUESTRAS COLECCIONES */}
      <section id="colecciones" className="bg-[#F4F1EC] py-16 text-[#1E2421]">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-bold text-[#B81D13] sm:text-4xl">
            Explora Nuestras Colecciones Festivas
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-neutral-600">
            Cada colección está diseñada cuenta por cuenta para darle un toque pixel navideño a tu
            hogar, mochilas o intercambios de regalo.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5">
            {collections.map((col, index) => {
              const badgeBg =
                index % 2 === 0
                  ? 'bg-[#D9823B]/20 ring-[#D9823B]/50'
                  : 'bg-[#2E5339]/15 ring-[#2E5339]/40';
              return (
                <Link
                  key={col.id}
                  to={`/tienda?collection=${col.slug}`}
                  className="group flex flex-col items-center"
                >
                  <div
                    className={`flex h-24 w-24 items-center justify-center rounded-full border-4 border-dashed border-[#B81D13]/45 ${badgeBg} text-4xl shadow-md ring-4 transition duration-200 group-hover:scale-105 group-hover:border-[#B81D13]`}
                  >
                    <span>{col.icon}</span>
                  </div>
                  <span className="mt-3 text-sm font-bold text-[#1E2421] group-hover:text-[#B81D13]">
                    {col.name}
                  </span>
                  <span className="text-xs text-neutral-500">{col.productCount} diseños</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ENCUENTRA EL REGALO PERFECTO + SUGERENCIAS CURADAS */}
      <section id="regalos" className="bg-[#F4F1EC] pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] bg-[#B81D13] px-5 pt-10 pb-8 text-white shadow-2xl sm:px-8">
            {/* Borde superior nevado */}
            <div
              className="pointer-events-none absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-white/90 via-white/40 to-white/90"
              aria-hidden="true"
            />

            <div className="text-center">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                Encuentra el Regalo Perfecto
              </h2>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-white/85">
                Filtra según para quién es el detalle, tu presupuesto en Soles y el tipo de Hama
                Beads que buscas.
              </p>
            </div>

            {/* Formulario de 4 filtros */}
            <form
              onSubmit={handleGiftSearch}
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#FDE6CE]">
                  ¿Para quién compras?
                </label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#1E2421] outline-none"
                >
                  <option value="ALL">Para todos</option>
                  <option value="KIDS">Niños y Fans</option>
                  <option value="ADULTS">Adultos y Hogar</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#FDE6CE]">
                  Presupuesto en Soles
                </label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#1E2421] outline-none"
                >
                  <option value="ALL">Cualquier precio</option>
                  <option value="UNDER_20">Hasta S/ 20.00</option>
                  <option value="20_45">S/ 20.00 – S/ 45.00</option>
                  <option value="OVER_45">Más de S/ 45.00</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#FDE6CE]">
                  Tipo de producto
                </label>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#1E2421] outline-none"
                >
                  <option value="ALL">Todos los tipos</option>
                  <option value="FIGURE">Figura Terminada</option>
                  <option value="DIY_KIT">Kit DIY para Armar</option>
                  <option value="PACK">Pack Navideño</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#FDE6CE]">
                  Tamaño de cuenta
                </label>
                <select
                  value={beadSize}
                  onChange={(e) => setBeadSize(e.target.value)}
                  className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#1E2421] outline-none"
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
                  className="inline-flex items-center gap-2 rounded-full bg-[#F4A968] px-8 py-3 text-sm font-extrabold text-[#6E120A] shadow-lg transition hover:bg-[#f6b880]"
                >
                  <Gift className="h-4 w-4" />
                  {searchingGifts ? 'Buscando...' : 'Buscar mi Regalo'}
                </button>
              </div>
            </form>

            {/* Bandeja verde de sugerencias curadas */}
            <div className="snow-dots-bg mt-8 rounded-[24px] bg-[#2E5339] p-5 sm:p-6">
              <h3 className="mb-5 text-center font-display text-2xl font-bold text-white">
                Sugerencias Curadas para Ti
              </h3>

              {giftResults.length === 0 ? (
                <div className="rounded-2xl bg-white/10 p-6 text-center text-sm text-white">
                  No encontramos coincidencias exactas con esos filtros.{' '}
                  <Link to="/tienda" className="font-bold underline text-[#F4A968]">
                    Ver todo el catálogo
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {giftResults.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. OFERTAS NAVIDEÑAS EXCLUSIVAS */}
      <section className="bg-[#F4F1EC] pb-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-[28px] shadow-xl">
            <img
              src={resolveAssetUrl('/uploads/seed/holiday-deals.jpg')}
              alt="Cajas navideñas y adornos Hama Beads beadi"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="md:pl-6">
            <span className="inline-block rounded-full bg-[#B81D13]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#B81D13]">
              Temporada Navideña
            </span>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-[#B81D13]">
              {settings.promo_title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-700">
              {settings.promo_description}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/tienda?onSale=true"
                className="rounded-full bg-[#B81D13] px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#9E190E]"
              >
                Ver Ofertas en Soles
              </Link>
              <Link
                to="/tienda?productType=DIY_KIT"
                className="rounded-full border-2 border-[#2E5339] px-6 py-3 text-sm font-bold text-[#2E5339] transition hover:bg-[#2E5339] hover:text-white"
              >
                Explorar Kits DIY
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
