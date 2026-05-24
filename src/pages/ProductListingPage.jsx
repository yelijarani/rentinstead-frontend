import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import categories, { normalizeCategory } from '../data/categories';
import ProductCard from '../components/ProductCard';

function ProductListingPage() {
  const { category } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, products } = useStore();
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [loading, setLoading] = useState(true);

  const normalizedRouteSlug = normalizeCategory(category);
  const categoryInfo = categories.find((item) => item.slug === normalizedRouteSlug);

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
        if (!normalizedRouteSlug) return true;
        const normalizedProductCat = normalizeCategory(product.category);
        return normalizedProductCat === normalizedRouteSlug;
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
  }, [products, category, search, minPrice, maxPrice, minRating]);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 300);
    return () => window.clearTimeout(timer);
  }, [category, search, minPrice, maxPrice, minRating]);

  if (!categoryInfo) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-lg">
          <h1 className="text-3xl font-semibold text-slate-900">Category not found</h1>
          <p className="mt-4 text-slate-600">Please pick a valid rental category from the homepage.</p>
          <Link
            to="/"
            className="mt-8 inline-flex rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 rounded-[32px] bg-gradient-to-r from-slate-900 to-cyan-700 px-8 py-10 text-white shadow-2xl">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-200/80">Browse category</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{categoryInfo.title} rentals</h1>
          <p className="max-w-2xl text-base text-slate-200">{categoryInfo.description} Explore curated options, compare pricing, and book with confidence.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title, location, or feature"
              className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3 text-white placeholder:text-slate-200 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-300/30"
            />
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Back to homepage
            </Link>
          </div>
        </div>
      </div>

      <div className="mb-8 grid gap-3 rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200 md:grid-cols-3">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Min price
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="₹0"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-100"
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
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Minimum rating
          <select
            value={minRating}
            onChange={(event) => setMinRating(event.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          >
            <option value="">Any rating</option>
            <option value="4.5">4.5+</option>
            <option value="4.7">4.7+</option>
            <option value="4.8">4.8+</option>
            <option value="4.9">4.9+</option>
          </select>
        </label>
      </div>

      {minPrice !== '' || maxPrice !== '' || minRating !== '' && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">Active filters:</span>
          {minPrice !== '' && <span className="rounded-full bg-cyan-100 px-3 py-1 text-sm text-cyan-800">Min ₹{minPrice}</span>}
          {maxPrice !== '' && <span className="rounded-full bg-cyan-100 px-3 py-1 text-sm text-cyan-800">Max ₹{maxPrice}</span>}
          {minRating !== '' && <span className="rounded-full bg-cyan-100 px-3 py-1 text-sm text-cyan-800">Rating {minRating}+</span>}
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

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{filteredProducts.length} options available</p>
          <h2 className="text-3xl font-semibold text-slate-900">Find your perfect rental</h2>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="h-96 rounded-[32px] bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 transition-opacity duration-500 ease-in-out opacity-100 animate-fadeIn">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onBookNow={() => navigate(`/product/book/${product.id}`)}
                onViewDetails={() => navigate(`/product/${product.id}`)}
                onAddToCart={() => addToCart(product)}
                inCart={isInCart(product.id)}
              />
            ))
          ) : (
            <div className="col-span-full rounded-[32px] border border-dashed border-slate-300 bg-gradient-to-b from-white to-slate-50 p-16 text-center shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 mb-6">
                <span className="text-3xl">📭</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No matching rentals found</h3>
              <p className="mt-2 text-slate-500 max-w-md mx-auto">We couldn't find any items matching your criteria in this category. Try adjusting your search or check back later.</p>
              <button
                onClick={() => setSearch('')}
                className="mt-8 inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 shadow-md"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductListingPage;
