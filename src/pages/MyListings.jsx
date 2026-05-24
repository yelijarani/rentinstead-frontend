import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchMyProperties } from '../services/propertyService';
import PropertyCard from '../components/PropertyCard';

function MyListings() {
  const { token } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProperties = async () => {
      setLoading(true);
      try {
        const data = await fetchMyProperties(token);
        setProperties(data);
      } catch (err) {
        setError(err.message || 'Unable to load your listings.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      loadProperties();
    }
  }, [token]);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-xl">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">My Listings</h1>
            <p className="mt-2 text-slate-600">Manage the rental listings you have created.</p>
          </div>
          <Link to="/create-listing" className="mt-4 inline-flex rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 sm:mt-0">
            Add New Listing
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl bg-white p-8 shadow-sm">Loading your listings...</div>
      ) : error ? (
        <div className="rounded-3xl bg-rose-50 p-6 text-sm text-rose-700 shadow-sm">{error}</div>
      ) : properties.length === 0 ? (
        <div className="rounded-3xl bg-slate-50 p-10 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">No listings yet</h2>
          <p className="mt-3 text-slate-600">Create your first rental listing to start receiving booking requests.</p>
          <Link to="/create-listing" className="mt-6 inline-flex rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-cyan-700">
            Create Listing
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => (
            <PropertyCard key={property._id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyListings;
