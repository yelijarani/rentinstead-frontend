import { normalizeCategory } from './categories';
import { listings } from './listings';

export const categories = [
  { slug: 'cameras', title: 'Cameras', description: 'Premium camera bodies and action gear.', imageUrl: 'https://images.unsplash.com/photo-1519181245277-cffeb31da2a4?auto=format&fit=crop&w=1200&q=80', accent: 'from-sky-500 to-blue-600' },
  { slug: 'electronics', title: 'Electronics', description: 'High-end laptops, consoles and monitors.', imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80', accent: 'from-violet-500 to-indigo-700' },
  { slug: 'furniture', title: 'Furniture', description: 'Modern pieces for staging, events, and everyday use.', imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80', accent: 'from-amber-400 to-orange-500' },
  { slug: 'gaming', title: 'Gaming', description: 'Premium gaming gear and equipment.', imageUrl: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=1200&q=80', accent: 'from-pink-500 to-rose-600' },
  { slug: 'bikes', title: 'Bikes', description: 'High-performance bikes for every adventure.', imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80', accent: 'from-orange-500 to-red-600' },
  { slug: 'apartments', title: 'Apartments', description: 'Short-term urban and coastal stays.', imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80', accent: 'from-orange-500 to-amber-600' },
  { slug: 'clothes', title: 'Clothes', description: 'Formalwear and seasonal outfits for every occasion.', imageUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80', accent: 'from-rose-500 to-pink-600' },
  { slug: 'sports', title: 'Sports', description: 'Equipment for fitness, training, and weekend adventures.', imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80', accent: 'from-cyan-500 to-teal-600' },
  { slug: 'tools', title: 'Tools', description: 'Reliable tools for home projects, repair work, and maintenance.', imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80', accent: 'from-slate-500 to-zinc-600' },
  { slug: 'camping', title: 'Camping', description: 'Outdoor essentials for hikes, road trips, and campsite weekends.', imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80', accent: 'from-lime-500 to-emerald-600' },
  { slug: 'dj-lights', title: 'DJ Lights', description: 'Professional lighting systems for events and performances.', imageUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=1200&q=80', accent: 'from-purple-500 to-pink-600' },
];

const fallbackImage = 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=80';

const normalizedProducts = listings.map((listing) => ({
  id: listing.id,
  category: normalizeCategory(listing.category),
  title: listing.title,
  description: listing.description,
  location: listing.location,
  pricePerDay: listing.pricePerDay,
  rating: listing.rating,
  reviews: listing.reviews,
  image: listing.images?.[0] || listing.image || fallbackImage,
  images: listing.images || [],
  features: listing.features || [],
  availability: listing.availability,
}));

export const products = Array.from(new Map(normalizedProducts.map((product) => [product.id, product])).values());
