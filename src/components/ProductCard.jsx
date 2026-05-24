import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star, ArrowRight } from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=80';

function ProductCard({ product = {}, onViewDetails, onBookNow, onAddToCart, inCart = false }) {
  const navigate = useNavigate();
  const {
    id,
    title = 'Untitled product',
    location = 'Unknown location',
    imageUrl,
    image,
    rating,
    pricePerDay,
    description = 'No description available.',
  } = product;

  const imageSource = image || imageUrl || FALLBACK_IMAGE;
  const [wishlisted, setWishlisted] = useState(false);
  const [imgSrc, setImgSrc] = useState(imageSource);

  useEffect(() => {
    setImgSrc(imageSource);
  }, [imageSource]);

  useEffect(() => {
    if (!id) {
      setWishlisted(false);
      return;
    }

    const saved = JSON.parse(localStorage.getItem('rentInsteadWishlist') || '[]');
    setWishlisted(saved.includes(id));
  }, [id]);

  const handleWishlistToggle = (event) => {
    event.stopPropagation();
    if (!id) return;

    const saved = JSON.parse(localStorage.getItem('rentInsteadWishlist') || '[]');
    const updated = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];

    localStorage.setItem('rentInsteadWishlist', JSON.stringify(updated));
    setWishlisted((current) => !current);
  };

  const handleViewDetails = (event) => {
    event?.stopPropagation();
    navigate(`/listing/${id}`);
  };

  const handleBookNow = (event) => {
    event?.stopPropagation();
    onBookNow?.(product);
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();
    onAddToCart?.(product);
  };

  const displayRating = typeof rating === 'number' ? rating.toFixed(1) : '--';
  const displayPrice = pricePerDay != null ? `₹${pricePerDay}` : '—';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleViewDetails}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleViewDetails(event);
        }
      }}
      className="group overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
    >
      <div className="relative overflow-hidden">
        <img
          src={imgSrc}
          alt={title}
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <button
          type="button"
          onClick={handleWishlistToggle}
          className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 backdrop-blur text-slate-900 shadow-lg transition-all hover:bg-white hover:scale-110"
        >
          <Heart
            className={`h-5 w-5 transition-all ${
              wishlisted ? 'fill-rose-500 text-rose-600' : 'stroke-slate-900'
            }`}
          />
        </button>
        {/* Price Badge */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-md">
          <p className="text-sm font-bold text-slate-900">{displayPrice}</p>
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900 line-clamp-2 hover:text-emerald-600 transition">{title}</h3>
            <div className="mt-2 flex items-center gap-1 text-sm text-slate-600">
              <MapPin className="h-4 w-4 text-slate-500" />
              <span>{location}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 border border-amber-200/50">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900">{displayRating}</span>
          </span>
        </div>

        <p className="text-sm leading-6 text-slate-600 line-clamp-2">{description}</p>

        <div className="grid gap-3 sm:grid-cols-3 pt-2">
          <button
            type="button"
            onClick={handleBookNow}
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-slate-800 hover:shadow-lg active:scale-95"
          >
            Book Now
          </button>
          <button
            type="button"
            onClick={handleViewDetails}
            className="inline-flex items-center justify-center rounded-full border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-all hover:border-emerald-400 hover:bg-slate-50 active:scale-95"
          >
            View
            <ArrowRight className="ml-2 h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={inCart}
            className={`inline-flex items-center justify-center rounded-full px-4 py-3 text-sm font-semibold transition-all active:scale-95 ${
              inCart
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-lg'
            }`}
          >
            {inCart ? 'Added' : 'Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
