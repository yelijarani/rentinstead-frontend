import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API } from '../services/api';
import categories from '../data/categories';
import LoadingSpinner from '../components/LoadingSpinner';
import MapPreview from '../components/MapPreview';

function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const { data } = await API.get(`/properties/${id}`);
        setProperty(data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Property not found');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-[2rem] bg-white/90 p-10 shadow-xl">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-[2rem] bg-white p-8 shadow-xl text-red-600">{error}</div>;
  }

  const imageSrc = property.images?.[0] || property.imageUrl || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80';
  const price = property.price || property.rent || 0;
  const location = property.location || property.address || 'Unknown location';

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <Link to="/properties" className="text-sm text-cyan-600 hover:underline">
          &larr; Back to listings
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <img src={imageSrc} alt={property.title} className="h-96 w-full rounded-3xl object-cover" />
            <h1 className="mt-6 text-3xl font-semibold text-slate-900">{property.title}</h1>
            <p className="mt-4 text-slate-600">{property.description}</p>
          </div>
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Rent</h2>
              <p className="mt-2 text-3xl font-bold text-cyan-700">${price}/mo</p>
            </div>
            <div className="grid gap-3 text-sm text-slate-700">
              <p>
                <strong>Category:</strong>{' '}
                {(() => {
                  const cat = categories.find((c) => c.slug === property.category || c.label === property.category);
                  return cat ? cat.label : property.category || 'N/A';
                })()}
              </p>
              <p><strong>Condition:</strong> {property.condition || 'N/A'}</p>
              <p><strong>Replacement Value:</strong> ${property.replacementValue || 'N/A'}</p>
              <p><strong>Location:</strong> {location}</p>
              <p><strong>Listed by:</strong> {property.owner?.name || 'Manager'}</p>
            </div>
            <div className="mt-6">
              <MapPreview location={location} title="Property map" height="h-64" />
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to={`/book/${property._id}`}
                className="rounded-full bg-cyan-600 px-6 py-3 text-center text-sm font-semibold text-white shadow-lg hover:bg-cyan-700 transition"
              >
                Book Now
              </Link>
              <Link
                to="/my-bookings"
                className="rounded-full bg-slate-100 px-6 py-3 text-center text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-200 transition"
              >
                My Bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetails;
