import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PremiumCard from './PremiumCard';
import categoriesConfig, { normalizeCategory } from '../data/categories';
import { useStore } from '../context/StoreContext';

const categories = [
  { slug: 'all', label: 'All Categories', emoji: '📦', description: 'View every available listing without filters.' },
  ...categoriesConfig
];

function CategorySection({ onFilterUpdate }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const resultsRef = useRef(null);
  const mountedRef = useRef(false);
  const { products, productsLoading, productsError } = useStore();

  const navigate = useNavigate();
  const activeCategory = categories.find((category) => category.slug === selectedCategory);

  const filteredListings = useMemo(() => {
    if (productsLoading) {
      return [];
    }

    const normalizedSearch = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const itemCategory = normalizeCategory(item.category);
      const selectedCatNorm = normalizeCategory(selectedCategory);
      const matchesCategory = selectedCategory === 'all' ? true : itemCategory === selectedCatNorm;
      const matchesSearch =
        !normalizedSearch ||
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.description.toLowerCase().includes(normalizedSearch) ||
        itemCategory.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [products, productsLoading, selectedCategory, searchQuery]);

  useEffect(() => {
    if (onFilterUpdate) {
      onFilterUpdate(filteredListings, selectedCategory);
    }
  }, [filteredListings, selectedCategory]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
  }, [filteredListings]);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category.slug);
    setSearchQuery('');
    if (category.slug === 'all') {
      navigate('/properties');
    } else {
      navigate(`/products/${category.slug}`);
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white/10 bg-emerald-950/90 p-6 shadow-2xl shadow-black/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">Browse by category</p>
            <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Explore rentals in a few taps</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-200/90">Quickly switch between categories and instantly see matching listings below.</p>
          </div>
          <div className="inline-flex rounded-full bg-white/5 px-4 py-2 text-sm font-medium text-emerald-100 ring-1 ring-white/10">
            {productsLoading ? 'Loading...' : `${filteredListings.length} ${filteredListings.length === 1 ? 'item' : 'items'} available`}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => {
            const isActive = selectedCategory === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => handleCategoryClick(category)}
                aria-pressed={isActive}
                className={`group flex items-center gap-3 rounded-3xl border p-4 transition-all duration-300 ease-out ${
                  isActive
                    ? 'border-emerald-300 bg-emerald-500/15 text-white shadow-[0_30px_55px_-35px_rgba(16,185,129,0.75)] ring-1 ring-emerald-300/30'
                    : 'border-white/10 bg-slate-950/70 text-slate-100 hover:border-emerald-300/70 hover:bg-emerald-500/10 hover:text-white'
                } focus:outline-none focus:ring-2 focus:ring-emerald-300/30`}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-3xl text-xl ${
                  isActive ? 'bg-emerald-300/15 text-emerald-100' : 'bg-white/10 text-emerald-200'
                }`}>
                  {category.emoji}
                </div>
                <div className="min-w-0 text-left">
                  <h3 className={`truncate text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-100'}`}>
                    {category.label}
                  </h3>
                  <p className={`mt-1 text-xs leading-5 ${isActive ? 'text-emerald-100/80' : 'text-slate-400'}`}>
                    {category.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="sr-only">Search within category listings</label>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={selectedCategory === 'all' ? 'Search everything...' : `Search ${activeCategory?.label || 'category'} listings...`}
            className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 shadow-inner shadow-black/20 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300/20"
          />
          <button
            type="button"
            onClick={() => handleCategoryClick(categories[0])}
            className="inline-flex h-12 items-center justify-center rounded-3xl bg-white/5 px-5 text-sm font-semibold text-emerald-100 transition hover:bg-white/10 hover:text-white"
          >
            Reset
          </button>
        </div>
      </div>

      <div ref={resultsRef} className="rounded-[2rem] border border-white/10 bg-slate-950/85 p-6 shadow-2xl shadow-black/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">Showing products</p>
            <h3 className="mt-2 text-2xl font-semibold text-white">{selectedCategory === 'all' ? 'All rentals' : `${activeCategory?.label || 'Category'} rentals`}</h3>
          </div>
          <span className="inline-flex rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-emerald-200">
            {productsLoading ? 'Loading live listings' : `${filteredListings.length} ${filteredListings.length === 1 ? 'item' : 'items'}`}
          </span>
        </div>

        {productsLoading ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="h-96 animate-pulse rounded-[2rem] bg-white/5" />
            ))}
          </div>
        ) : productsError ? (
          <div className="mt-6 rounded-3xl border border-dashed border-rose-300/60 bg-rose-950/20 p-6 text-center text-rose-100">
            <p className="text-base font-semibold">Unable to load live listings.</p>
            <p className="mt-2 text-sm text-rose-100/90">{productsError}</p>
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredListings.map((product) => (
              <PremiumCard
                key={product.id}
                product={{ ...product, badge: product.rating >= 4.8 ? 'Top Rated' : undefined }}
                onView={() => navigate(`/listing/${product.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-dashed border-emerald-300/60 bg-emerald-950/20 p-6 text-center text-emerald-100">
            <p className="text-base font-semibold">No listings available</p>
            <p className="mt-2 text-sm text-emerald-200">Try another category or clear filters to explore everything.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default CategorySection;
