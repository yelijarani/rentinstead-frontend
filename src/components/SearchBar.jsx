import { useEffect, useRef, useState } from 'react';

export default function SearchBar({ items = [], placeholder = 'Search...', onResults = () => {}, onSelect = () => {} }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const debounceMs = 250;

  useEffect(() => {
    const handler = setTimeout(() => {
      const normalizedQuery = (query || '').trim().toLowerCase();

      if (!normalizedQuery) {
        setSuggestions([]);
        onResults(items);
        setOpen(false);
        return;
      }

      const filtered = items.filter((item) => {
        const title = (item.title || '').toLowerCase();
        const category = (item.category || '').toLowerCase();
        const location = (item.location || '').toLowerCase();
        return title.includes(normalizedQuery) || category.includes(normalizedQuery) || location.includes(normalizedQuery);
      });

      setSuggestions(filtered.slice(0, 8));
      onResults(filtered);
      setOpen(filtered.length > 0);
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [query, items, onResults]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    }

    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  function handleSelect(item) {
    setQuery(item.title || '');
    setOpen(false);
    onSelect(item);
  }

  function handleFocus() {
    if (suggestions.length > 0 && query.trim()) {
      setOpen(true);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <label className="sr-only">Search products</label>
      <input
        className="w-full rounded-3xl border border-white/20 bg-slate-950/80 px-5 py-4 text-white placeholder:italic placeholder:text-emerald-200 shadow-lg shadow-slate-950/30 transition focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
        role="searchbox"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={handleFocus}
        placeholder={placeholder}
        aria-label="Search products by title, category, or location"
        autoComplete="off"
      />

      <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-lg">🔎</div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 z-50 mt-3 max-h-80 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_25px_60px_-30px_rgba(15,23,42,0.45)]">
          <ul className="max-h-80 overflow-y-auto divide-y divide-slate-200">
            {suggestions.map((item) => (
              <li key={item.id || item.title}>
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="w-full px-4 py-3 transition duration-150 ease-out hover:bg-slate-100 focus:bg-slate-100 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xl text-slate-400">📦</div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900">{item.title}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5">{item.category || 'Unknown'}</span>
                        {item.location && <span className="truncate">{item.location}</span>}
                      </div>
                    </div>

                    <div className="whitespace-nowrap text-sm font-semibold text-slate-900">₹{item.pricePerDay ?? item.price ?? '—'}/day</div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {open && query.trim() && suggestions.length === 0 && (
        <div className="absolute left-0 right-0 z-50 mt-3 rounded-2xl border border-white/10 bg-slate-900 p-4 text-center text-sm text-slate-400 shadow-2xl shadow-slate-950/50">
          No results found. Try searching by title, category, or location.
        </div>
      )}
    </div>
  );
}
