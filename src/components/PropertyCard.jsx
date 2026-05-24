import { Link } from 'react-router-dom';
import categories from '../data/categories';

function PropertyCard({ property, showActions = false, onEdit, onDelete }) {
  const img = property.images?.[0] || property.imageUrl || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80';
  const price = property.price || property.rent || 0;
  const location = property.location || property.address || 'Unknown location';

  const categoryLabel = (() => {
    if (!property.category) return null;
    const cat = categories.find((c) => c.slug === property.category || c.label === property.category);
    return cat ? cat.label : property.category;
  })();

  return (
    <article className="group flex min-h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white/70 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <div className="relative h-56 overflow-hidden">
        <img src={img} alt={property.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        <div className="absolute left-4 bottom-4 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-900 shadow-sm">
          {property.owner?.name || 'Hosted'}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 line-clamp-2">{property.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 line-clamp-2">{property.description}</p>
        </div>

        {categoryLabel && (
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
            {categoryLabel}
          </span>
        )}

        <div className="grid gap-3 text-sm text-slate-500 sm:grid-cols-2">
          <div className="rounded-3xl bg-slate-50 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Bedrooms</p>
            <p className="mt-2 text-base font-semibold text-slate-900">{property.bedrooms || 'N/A'}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Bathrooms</p>
            <p className="mt-2 text-base font-semibold text-slate-900">{property.bathrooms || 'N/A'}</p>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">{location}</p>
            <p className="text-xl font-semibold text-cyan-700">${price}/mo</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/properties/${property._id}`}
              className="inline-flex h-11 items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Details
            </Link>
            <Link
              to={`/book/${property._id}`}
              className="inline-flex h-11 items-center justify-center rounded-full border border-cyan-600 bg-white px-4 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
            >
              Book
            </Link>
          </div>
        </div>

        {showActions && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={onEdit}
              className="inline-flex h-11 items-center justify-center rounded-full border border-amber-500 px-4 py-2 text-sm font-semibold text-amber-600 transition hover:bg-amber-50"
            >
              Edit
            </button>
            <button
              onClick={onDelete}
              className="inline-flex h-11 items-center justify-center rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default PropertyCard;
