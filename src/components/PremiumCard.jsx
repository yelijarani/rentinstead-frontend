import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Button from './Button';

function Star({ filled }) {
  return (
    <svg className={`h-4 w-4 ${filled ? 'text-amber-400' : 'text-slate-300'}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118L10 13.347l-2.82 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L3.546 8.72c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
    </svg>
  );
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=80';

export default function PremiumCard({ product = {}, onView }) {
  const {
    id,
    title = 'Untitled product',
    image,
    imageUrl,
    location = 'Unknown location',
    rating,
    pricePerDay,
    price,
    badge: badgeOverride,
  } = product;

  const imageSource = image || imageUrl || FALLBACK_IMAGE;
  const [wish, setWish] = useState(false);
  const [imgSrc, setImgSrc] = useState(imageSource);

  useEffect(() => {
    setImgSrc(imageSource);
  }, [imageSource]);

  useEffect(() => {
    if (!id) {
      setWish(false);
      return;
    }
    const saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setWish(saved.includes(id));
  }, [id]);

  const handleView = () => onView?.(product);
  const badge = badgeOverride || (rating >= 4.8 ? 'Top Rated' : product.popular ? 'Popular' : 'Instant');
  const displayPrice = price ?? pricePerDay ?? '—';
  const displayRating = typeof rating === 'number' ? rating.toFixed(1) : '—';

  return (
    <article
      role={onView ? 'button' : undefined}
      tabIndex={onView ? 0 : undefined}
      onClick={handleView}
      onKeyDown={(event) => {
        if (onView && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          handleView();
        }
      }}
      className="group relative overflow-hidden card-surface float-y fade-in"
    >
      <div className="relative h-52 w-full overflow-hidden rounded-t-2xl bg-slate-900/40">
        <img
          src={imgSrc}
          alt={title}
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-4 top-4 inline-flex items-center rounded-full bg-emerald-700/90 px-3 py-1 text-xs font-semibold text-white shadow-lg">
          <span className="text-sm">{badge}</span>
        </div>

        <button
          aria-label="Add to wishlist"
          onClick={(event) => {
            event.stopPropagation();
            if (!id) return;
            const saved = JSON.parse(localStorage.getItem('wishlist') || '[]');
            const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
            localStorage.setItem('wishlist', JSON.stringify(next));
            setWish((current) => !current);
          }}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/6 text-white/90 shadow transition-transform hover:scale-105"
        >
          <svg className={`h-5 w-5 ${wish ? 'text-rose-400' : 'text-white/60'}`} viewBox="0 0 24 24" fill={wish ? 'currentColor' : 'none'} stroke="currentColor">
            <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
          </svg>
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-slate-900 line-clamp-2">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{location}</p>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} filled={typeof rating === 'number' ? i < Math.round(rating) : i < 4} />
              ))}
            </div>
            <span className="text-sm text-slate-500">{displayRating}</span>
          </div>

          <div className="text-right">
            <p className="text-sm text-slate-500">per day</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">₹{displayPrice}</p>
          </div>
        </div>

        <div className="mt-4">
          <Button variant="primary" className="w-full" onClick={(event) => {
            event.stopPropagation();
            onView?.(product);
          }}>
            View
          </Button>
        </div>
      </div>
    </article>
  );
}
