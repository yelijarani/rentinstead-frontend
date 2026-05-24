import { Link, useNavigate } from 'react-router-dom';
import { useState, useCallback, useMemo } from 'react';
import SearchBar from '../components/SearchBar';
import PremiumCard from '../components/PremiumCard';
import CategorySection from '../components/CategorySection';
import Testimonials from '../components/Testimonials';
import CTA from '../components/CTA';
import Footer from '../components/Footer';
import { useStore } from '../context/StoreContext';

function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [location, setLocation] = useState('Hyderabad');
  const [categoryState, setCategoryState] = useState({ selectedCategory: 'all', filteredListings: [] });
  const { products, productsLoading } = useStore();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const totalItems = products.length;
    const avgRating = totalItems
      ? (products.reduce((sum, product) => sum + Number(product.rating || 0), 0) / totalItems).toFixed(1)
      : '4.9';

    return {
      totalItems,
      estimatedSavings: totalItems ? `₹${Math.round(totalItems * 2200).toLocaleString('en-IN')}` : '₹0',
      avgRating,
    };
  }, [products]);

  const handleCategoryUpdate = useCallback((filteredListings, selectedCategory) => {
    setCategoryState({ selectedCategory, filteredListings });
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate('/properties');
  };

  return (
    <div className="space-y-16 overflow-hidden">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-6 py-16 text-white shadow-2xl sm:px-10 lg:px-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.08),transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.08),transparent_18%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[length:64px_64px] opacity-40" />
        <div className="relative mx-auto max-w-5xl space-y-10">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex rounded-full border border-emerald-300/40 bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.32em] text-emerald-100 shadow-sm shadow-black/10">
              {productsLoading ? 'Loading live listings' : `${stats.totalItems.toLocaleString('en-IN')} items available near Hyderabad`}
            </span>
            <h1 className="text-5xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
              Rent it.<br />Don’t buy it.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-emerald-100/85 sm:text-xl">
              Borrow homes, gear, and essentials from people in your neighbourhood. Save money, reduce waste.
            </p>
          </div>

          <form onSubmit={handleSearch} className="rounded-[2rem] glass p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-[1fr_220px_140px]">
              <div className="block">
                <SearchBar
                  items={products}
                  placeholder="Search homes, gear, or essentials..."
                  onResults={(r) => setSearchResults(r)}
                  onSelect={(item) => {
                    setSearchTerm(item.title || '');
                    navigate(`/listing/${item.id}`);
                  }}
                />
              </div>
              <label className="block">
                <span className="sr-only">Location</span>
                <select
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  className="w-full rounded-3xl border border-white/20 bg-slate-950/80 px-5 py-4 text-white focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30"
                >
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Delhi">Delhi</option>
                </select>
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-3xl bg-amber-400 px-6 py-4 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition duration-300 hover:-translate-y-0.5 hover:bg-amber-300"
              >
                Search
              </button>
            </div>
          </form>

          <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/10 p-5 text-sm text-emerald-100 shadow-2xl shadow-black/10 sm:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="text-2xl font-semibold text-white">{productsLoading ? '...' : stats.totalItems.toLocaleString('en-IN')}</p>
              <p className="mt-2 text-sm text-emerald-200">Live listings</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="text-2xl font-semibold text-white">{productsLoading ? '...' : stats.estimatedSavings}</p>
              <p className="mt-2 text-sm text-emerald-200">Estimated savings</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="text-2xl font-semibold text-white">{productsLoading ? '...' : `${stats.avgRating}★`}</p>
              <p className="mt-2 text-sm text-emerald-200">Average rating</p>
            </div>
          </div>
        </div>
      </section>

      <CategorySection onFilterUpdate={handleCategoryUpdate} />

      {categoryState.filteredListings.length > 0 ? (
        <section className="space-y-6">
          <div className="rounded-[2rem] bg-white/85 p-8 shadow-xl backdrop-blur-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-600">Popular Rentals</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-900">
                  {categoryState.selectedCategory === 'all'
                    ? 'Top rentals picked for you.'
                    : categoryState.selectedCategory === 'cameras'
                    ? 'Top camera rentals for you'
                    : categoryState.selectedCategory === 'electronics'
                    ? 'Popular electronics near you'
                    : categoryState.selectedCategory === 'clothes'
                    ? 'Trending clothing rentals'
                    : categoryState.selectedCategory === 'furniture'
                    ? 'Top furniture rentals for you'
                    : categoryState.selectedCategory === 'apartments'
                    ? 'Popular apartment rentals near you'
                    : 'Top rentals picked for you.'}
                </h2>
              </div>
              <Link
                to="/properties"
                className="inline-flex h-12 items-center justify-center rounded-full bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Browse all properties
              </Link>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {categoryState.filteredListings.slice(0, 4).map((product) => (
                <PremiumCard
                  key={product.id}
                  product={{ ...product, badge: product.rating >= 4.8 ? 'Top Rated' : undefined }}
                  onView={() => navigate(`/listing/${product.id}`)}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-[2rem] bg-white/90 p-8 shadow-xl backdrop-blur-sm">
          <h2 className="text-3xl font-semibold text-slate-900">Built for renters who want confidence.</h2>
          <p className="text-slate-600">
            Rent Instead of Buy offers a clean platform for discovering available rental homes, managing bookings, and tracking your requests in one place.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">Verified listings</h3>
              <p className="mt-2 text-sm text-slate-600">Each property includes clear pricing, visuals, and contact details.</p>
            </div>
            <div className="rounded-[1.75rem] bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">Secure access</h3>
              <p className="mt-2 text-sm text-slate-600">JWT authentication keeps your account data protected across the platform.</p>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />

      <section className="mt-6">
        <CTA />
      </section>

      <Footer />
    </div>
  );
}

export default Home;
