import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { fetchCollections, fetchProducts } from '../lib/api';
import type { Collection, Product } from '../types';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const collection = searchParams.get('collection') || 'all';
  const beadSize = searchParams.get('beadSize') || 'ALL';
  const productType = searchParams.get('productType') || 'ALL';
  const onSale = searchParams.get('onSale') === 'true';
  const sort = searchParams.get('sort') || '';

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    fetchCollections().then(setCollections).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchProducts({ q, collection, beadSize, productType, onSale, sort })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [q, collection, beadSize, productType, onSale, sort]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'ALL' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#F4F1EC] py-8 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 rounded-[28px] bg-[#2E5339] p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-3xl font-bold sm:text-4xl">
                Catálogo Navideño beadi
              </h1>
              <p className="mt-1 text-sm text-white/85">
                Todos nuestros Hama Beads hechos a mano, llaveros, adornos de árbol y kits DIY en
                Soles (PEN).
              </p>
            </div>
            <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#FDE6CE]">
              {products.length} {products.length === 1 ? 'resultado' : 'resultados'}
            </span>
          </div>

          <form onSubmit={handleSearchSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                maxLength={80}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Buscar por nombre o descripción..."
                className="w-full rounded-full bg-white py-3 pr-4 pl-11 text-sm font-medium text-[#1E2421] outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#F4A968] px-7 py-3 text-sm font-extrabold text-[#6E120A] transition hover:bg-[#f6b880]"
            >
              Buscar
            </button>
          </form>
        </div>

        {/* Pills de colecciones */}
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => updateParam('collection', 'all')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold shadow-xs transition ${
              collection === 'all'
                ? 'bg-[#B81D13] text-white'
                : 'bg-white text-[#1E2421] hover:bg-[#F4A968]/30'
            }`}
          >
            ✨ Todas
          </button>
          {collections.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => updateParam('collection', c.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold shadow-xs transition ${
                collection === c.slug
                  ? 'bg-[#B81D13] text-white'
                  : 'bg-white text-[#1E2421] hover:bg-[#F4A968]/30'
              }`}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        {/* Barra de filtros */}
        <div className="mb-8 grid grid-cols-2 gap-2 rounded-2xl bg-white p-3.5 shadow-xs sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:p-4">
          <div className="col-span-2 flex items-center gap-1.5 text-xs font-bold uppercase text-[#2E5339] sm:col-span-1">
            <SlidersHorizontal className="h-4 w-4" />
            Filtros:
          </div>

          <select
            value={beadSize}
            onChange={(e) => updateParam('beadSize', e.target.value)}
            className="w-full rounded-full border border-neutral-200 bg-[#F4F1EC] px-3 py-2 text-xs font-semibold outline-none sm:w-auto sm:px-4"
          >
            <option value="ALL">Tamaño: Todos</option>
            <option value="MINI">Mini 2.6mm</option>
            <option value="MIDI">Midi 5mm</option>
          </select>

          <select
            value={productType}
            onChange={(e) => updateParam('productType', e.target.value)}
            className="w-full rounded-full border border-neutral-200 bg-[#F4F1EC] px-3 py-2 text-xs font-semibold outline-none sm:w-auto sm:px-4"
          >
            <option value="ALL">Tipo: Todos</option>
            <option value="FIGURE">Figura Terminada</option>
            <option value="DIY_KIT">Kit DIY</option>
            <option value="PACK">Pack Navideño</option>
          </select>

          <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-neutral-200 bg-[#F4F1EC] px-3 py-2 text-xs font-semibold sm:w-auto sm:px-4">
            <input
              type="checkbox"
              checked={onSale}
              onChange={(e) => updateParam('onSale', e.target.checked ? 'true' : 'false')}
              className="accent-[#B81D13]"
            />
            Solo ofertas
          </label>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="w-full rounded-full border border-neutral-200 bg-[#F4F1EC] px-3 py-2 text-xs font-semibold outline-none sm:ml-auto sm:w-auto sm:px-4"
          >
            <option value="">Orden destacado</option>
            <option value="price_asc">Menor precio</option>
            <option value="price_desc">Mayor precio</option>
            <option value="discount">Mayor descuento</option>
            <option value="newest">Más recientes</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="col-span-2 text-center text-xs font-bold text-[#B81D13] hover:underline sm:col-span-1"
          >
            Limpiar
          </button>
        </div>

        {/* Grid de resultados */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-white/70 sm:h-80 sm:rounded-[26px]" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-xs sm:p-12">
            <p className="text-lg font-bold text-[#1E2421]">
              No hay productos que coincidan con tu búsqueda
            </p>
            <p className="mt-1 text-sm text-neutral-600">
              Prueba limpiando los filtros para ver toda la colección navideña.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-[#B81D13] px-6 py-2.5 text-sm font-bold text-white"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
