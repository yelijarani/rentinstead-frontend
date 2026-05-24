// Centralized category configuration shared by the frontend

export const categoryAliases = {
  camera: 'cameras',
  cameras: 'cameras',
  photography: 'cameras',
  'photography-equipment': 'cameras',
  electronic: 'electronics',
  electronics: 'electronics',
  laptop: 'electronics',
  mobile: 'electronics',
  tablet: 'electronics',
  'smart-tv': 'electronics',
  speakers: 'electronics',
  headphones: 'electronics',
  'gaming-console': 'gaming',
  gaming: 'gaming',
  game: 'gaming',
  games: 'gaming',
  furniture: 'furniture',
  furnitures: 'furniture',
  sofa: 'furniture',
  bed: 'furniture',
  'dining-table': 'furniture',
  chair: 'furniture',
  'office-furniture': 'furniture',
  clothes: 'clothes',
  clothing: 'clothes',
  cloth: 'clothes',
  shirt: 'clothes',
  shoes: 'clothes',
  watches: 'clothes',
  bags: 'clothes',
  apartment: 'apartments',
  apartments: 'apartments',
  house: 'apartments',
  studio: 'apartments',
  'luxury-home': 'apartments',
  bike: 'bikes',
  bikes: 'bikes',
  bicycle: 'bikes',
  bicycles: 'bikes',
  scooter: 'bikes',
  sports: 'sports',
  sport: 'sports',
  'sports-equipment': 'sports',
  fitness: 'sports',
  tools: 'tools',
  tool: 'tools',
  camping: 'camping',
  camp: 'camping',
  'camping-gear': 'camping',
  'dj-lights': 'dj-lights',
  'dj-light': 'dj-lights',
  dj: 'dj-lights',
  lights: 'dj-lights',
  light: 'dj-lights'
};

export const normalizeCategory = (str) => {
  if (!str) return '';
  const normalized = String(str).toLowerCase().trim().replace(/\s+/g, '-');
  return categoryAliases[normalized] || normalized;
};

const categories = [
  { slug: 'cameras', title: 'Cameras', label: 'Cameras', emoji: '📷', icon: 'Camera', description: 'Premium camera bodies, lenses, and action gear.', accent: 'from-sky-500 to-blue-600', group: 'Electronics' },
  { slug: 'electronics', title: 'Electronics', label: 'Electronics', emoji: '💻', icon: 'Cpu', description: 'Laptops, monitors, consoles, and other smart devices.', accent: 'from-violet-500 to-indigo-700', group: 'Electronics' },
  { slug: 'furniture', title: 'Furniture', label: 'Furniture', emoji: '🛋️', icon: 'Sofa', description: 'Sofas, tables, chairs, and bedroom essentials.', accent: 'from-amber-400 to-amber-600', group: 'Furniture' },
  { slug: 'gaming', title: 'Gaming', label: 'Gaming', emoji: '🎮', icon: 'Gamepad', description: 'Console rentals, accessories, and gaming setups.', accent: 'from-pink-500 to-rose-600', group: 'Electronics' },
  { slug: 'bikes', title: 'Bikes', label: 'Bikes', emoji: '🚲', icon: 'Bicycle', description: 'Road bikes, mountain bikes, and electric rides.', accent: 'from-emerald-500 to-lime-600', group: 'Vehicles' },
  { slug: 'apartments', title: 'Apartments', label: 'Apartments', emoji: '🏢', icon: 'Home', description: 'Stylish stays and apartment rentals in your city.', accent: 'from-orange-500 to-amber-600', group: 'Property Rentals' },
  { slug: 'clothes', title: 'Clothes', label: 'Clothes', emoji: '👔', icon: 'Shirt', description: 'Formal wear, party outfits, and seasonal clothing.', accent: 'from-rose-500 to-pink-600', group: 'Fashion' },
  { slug: 'sports', title: 'Sports', label: 'Sports', emoji: '⚽', icon: 'Trophy', description: 'Equipment rentals for fitness, training, and outdoor games.', accent: 'from-cyan-500 to-teal-600', group: 'Lifestyle' },
  { slug: 'tools', title: 'Tools', label: 'Tools', emoji: '🔧', icon: 'Hammer', description: 'Power tools, hand tools, and repair essentials.', accent: 'from-slate-500 to-zinc-600', group: 'Home & Repair' },
  { slug: 'camping', title: 'Camping', label: 'Camping', emoji: '⛺', icon: 'Tent', description: 'Tents, coolers, and outdoor gear for your next trip.', accent: 'from-lime-500 to-emerald-600', group: 'Outdoor' },
  { slug: 'dj-lights', title: 'DJ Lights', label: 'DJ Lights', emoji: '💡', icon: 'Zap', description: 'Professional lighting systems for events and performances.', accent: 'from-purple-500 to-pink-600', group: 'Events & Others' }
];

export default categories;
