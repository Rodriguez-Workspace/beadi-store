import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function SearchModal() {
  const { isSearchOpen, setSearchOpen, themeConfig } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  if (!isSearchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const term = query.trim();
    navigate(`/${term ? `?q=${encodeURIComponent(term)}` : ''}#catalogo`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-24 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-xl text-[var(--brand-primary)] uppercase">
            Buscar en beadi
          </h3>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-full bg-neutral-100 p-1.5 text-neutral-600 hover:bg-neutral-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={themeConfig.searchPlaceholder}
              className="w-full rounded-full border border-neutral-300 bg-[var(--brand-bg)] py-3 pr-4 pl-10 text-sm outline-none focus:border-[var(--brand-primary)]"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[var(--brand-primary)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[var(--brand-primary-hover)]"
          >
            Buscar
          </button>
        </form>
      </div>
    </div>
  );
}
