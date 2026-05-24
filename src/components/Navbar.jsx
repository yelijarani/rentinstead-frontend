import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getDashboardPath, getRoleLabel } from '../utils/roleUtils';

function Navbar() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { cartCount } = useStore();

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((segment) => segment[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'RI';

  const dashboardPath = user ? getDashboardPath(user.role) : '/login';
  const roleLabel = user ? getRoleLabel(user.role) : 'Guest';

  const navItems = [
    { label: 'Browse', to: '/properties' },
    { label: 'Admin', to: user?.role === 'admin' ? '/admin' : '/admin/login' },
    ...(user?.role === 'admin' ? [] : [{ label: 'Dashboard', to: dashboardPath }]),
    { label: 'Cart', to: '/cart', badge: cartCount },
    { label: 'Bookings', to: '/my-bookings' },
    { label: 'List an Item', to: '/create-listing' },
  ];

  const handleLogout = () => {
    logout();
    setOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-emerald-950/60 shadow-2xl shadow-slate-950/20 backdrop-blur-xl transition duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="text-lg font-semibold tracking-tight text-white transition hover:text-emerald-100"
        >
          <span className="text-emerald-300">Rent</span>Instead
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative rounded-3xl px-4 py-2 text-sm font-medium transition duration-300 ${
                  isActive
                    ? 'bg-white/10 text-white shadow-lg shadow-emerald-950/20'
                    : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
              {item.badge ? (
                <span className="absolute -right-2 -top-2 inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-amber-400 px-2 text-xs font-semibold text-slate-950">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/properties"
            className="hidden rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition duration-300 hover:-translate-y-0.5 hover:bg-amber-300 md:inline-flex"
          >
            Book Now
          </Link>

          {user ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-3 rounded-full bg-white/10 px-3 py-2 text-white shadow-inner shadow-slate-950/20 backdrop-blur-sm transition hover:bg-white/15"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-sm font-semibold uppercase tracking-wide text-white shadow-sm">
                  {initials}
                </div>
                <div className="hidden min-w-[8rem] flex-col text-left sm:flex">
                  <span className="text-sm font-semibold text-white">{user.name}</span>
                  <span className="text-xs text-emerald-200">{roleLabel}</span>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-3 w-48 rounded-2xl border border-white/10 bg-slate-950/95 p-2 shadow-[0_20px_60px_rgba(15,23,42,0.55)]">
                  <div className="rounded-xl px-3 py-2 text-sm text-slate-200">
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="mt-1 text-xs text-slate-300">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-100 transition hover:bg-rose-500/10"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 md:inline-flex"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg shadow-slate-950/20 transition duration-300 hover:bg-white/15 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className={`md:hidden ${open ? 'block' : 'hidden'} border-t border-white/10 bg-emerald-950/95 px-4 pb-4 pt-3`}>
        <div className="space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-3xl px-4 py-3 text-sm font-medium transition duration-300 ${
                  isActive ? 'bg-white/10 text-white' : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
              {item.badge ? <span className="ml-2 inline-flex rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold text-slate-950">{item.badge}</span> : null}
            </NavLink>
          ))}
          <Link
            to="/properties"
            onClick={() => setOpen(false)}
            className="inline-flex w-full items-center justify-center rounded-full bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition duration-300 hover:bg-amber-300"
          >
            Book Now
          </Link>
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-full items-center justify-center rounded-full border border-rose-300/40 px-4 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/10"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
