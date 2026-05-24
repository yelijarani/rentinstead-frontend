import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roleUtils';

export default function Footer() {
  const { user } = useAuth();
  const dashboardPath = user ? getDashboardPath(user.role) : '/login';

  return (
    <footer className="mt-12 border-t border-white/6 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h4 className="text-lg font-bold text-white">RentInstead</h4>
            <p className="mt-2 text-sm text-slate-300">Premium rentals from people nearby. Safer, cleaner, and easier.</p>
          </div>

          <div>
            <h5 className="font-semibold text-white">Product</h5>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li><Link to="/properties">Browse</Link></li>
              <li><Link to="/create-listing">List an item</Link></li>
              <li><Link to={dashboardPath}>Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-white">Company</h5>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/terms">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/6 pt-6 sm:flex-row">
          <p className="text-sm text-slate-400">© {new Date().getFullYear()} RentInstead — Built for renters.</p>
          <div className="flex items-center gap-3 text-slate-300">
            <a href="#" className="hover:text-white">Twitter</a>
            <a href="#" className="hover:text-white">Instagram</a>
            <a href="#" className="hover:text-white">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
