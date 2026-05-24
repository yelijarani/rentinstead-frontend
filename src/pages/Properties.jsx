import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import categories, { normalizeCategory } from '../data/categories';

function Properties() {
  const navigate = useNavigate();
  const { addToCart, isInCart, products } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');

  useEffect(() => {
    setSelectedCategory('all');
  }, []);

  const categoryOptions = [
    { slug: 'all', title: 'All Categories' },
    ...categories.map(({ slug, title }) => ({ slug, title }))
  ];

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const parsedMinPrice = minPrice === '' || Number.isNaN(Number(minPrice)) ? 0 : Number(minPrice);
    const parsedMaxPrice = maxPrice === '' || Number.isNaN(Number(maxPrice)) ? Number.POSITIVE_INFINITY : Number(maxPrice);
    const parsedMinRating = minRating === '' || Number.isNaN(Number(minRating)) ? 0 : Number(minRating);

    return products
      .filter((product) => {
        const location = product.location || product.rawProperty?.address || '';
        const image = product.image || product.imageUrl || '';
        return product.title && product.pricePerDay != null && location && image;
      })
      .filter((product) => {
        if (selectedCategory === 'all') return true;
        return normalizeCategory(product.category) === normalizeCategory(selectedCategory);
      })
      .filter((product) => {
        const price = Number(product.pricePerDay) || 0;
        return price >= parsedMinPrice && price <= parsedMaxPrice;
      })
      .filter((product) => {
        const rating = Number(product.rating) || 0;
        return rating >= parsedMinRating;
      })
      .filter((product) => {
        if (!normalizedSearch) return true;
        return [product.title, product.description, product.location, product.category]
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch);
      });
  }, [products, search, selectedCategory, minPrice, maxPrice, minRating]);

  const hasActiveFilters = minPrice !== '' || maxPrice !== '' || minRating !== '';

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] bg-white/90 p-6 shadow-xl shadow-slate-200 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">Browse Rentals</h1>
            <p className="mt-2 text-slate-600">Filter by category, search live, and book the best gear or space for your next project.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <input
              aria-label="Search rentals"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, location, or category"
              className="min-w-0 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categoryOptions.map((category) => {
            const active = selectedCategory === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => setSelectedCategory(category.slug)}
                className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                }`}
              >
                {category.title}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Min price
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="₹0"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Max price
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="₹500"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Minimum rating
            <select
              value={minRating}
              onChange={(event) => setMinRating(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">Any rating</option>
              <option value="4.5">4.5+</option>
              <option value="4.7">4.7+</option>
              <option value="4.8">4.8+</option>
              <option value="4.9">4.9+</option>
            </select>
          </label>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Active filters:</span>
            {minPrice !== '' && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800">Min ₹{minPrice}</span>}
            {maxPrice !== '' && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800">Max ₹{maxPrice}</span>}
            {minRating !== '' && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800">Rating {minRating}+</span>}
            <button
              type="button"
              onClick={() => {
                setMinPrice('');
                setMaxPrice('');
                setMinRating('');
              }}
              className="rounded-full border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Showing rentals</p>
            <h2 className="text-2xl font-semibold text-slate-900">{filteredProducts.length} options available</h2>
          </div>
          <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
            {selectedCategory === 'all' ? 'All categories' : `${categoryOptions.find((item) => item.slug === selectedCategory)?.title}`}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-600">
            <p className="text-lg font-semibold text-slate-900">No rentals match your search.</p>
            <p className="mt-2">Try another keyword or clear the selected category.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={() => navigate(`/product/${product.id}`)}
                onBookNow={() => navigate(`/product/book/${product.id}`)}
                onAddToCart={() => addToCart(product)}
                inCart={isInCart(product.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Properties;
