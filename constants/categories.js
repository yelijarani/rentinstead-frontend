// Central canonical category list for listings and property validation
const canonicalCategories = [
  'cameras',
  'electronics',
  'furniture',
  'gaming',
  'bikes',
  'apartments',
  'clothes',
  'sports',
  'tools',
  'camping',
  'dj-lights',
];

const categoryAliases = {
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
  gaming: 'gaming',
  'gaming-console': 'gaming',
  furniture: 'furniture',
  furnitures: 'furniture',
  sofa: 'furniture',
  bed: 'furniture',
  'dining-table': 'furniture',
  chair: 'furniture',
  'office-furniture': 'furniture',
  clothes: 'clothes',
  clothing: 'clothes',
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
  scooter: 'bikes',
  sports: 'sports',
  'sports-equipment': 'sports',
  fitness: 'sports',
  tools: 'tools',
  tool: 'tools',
  camping: 'camping',
  'camping-gear': 'camping',
  'dj-lights': 'dj-lights',
  'dj-light': 'dj-lights',
};

const normalizeCategory = (value) => {
  if (typeof value !== 'string') return '';

  const normalized = value.toLowerCase().trim().replace(/\s+/g, '-');
  if (!normalized) return '';

  return categoryAliases[normalized] || (canonicalCategories.includes(normalized) ? normalized : '');
};

module.exports = {
  categories: canonicalCategories,
  categoryAliases,
  normalizeCategory,
  isValidCategory: (value) => Boolean(normalizeCategory(value)),
};
