const Property = require('../models/Property');
const { categories: allowedCategories, normalizeCategory } = require('../constants/categories');

const getNormalizedCategory = (value) => {
  if (typeof value !== 'string') {
    return '';
  }

  const normalized = normalizeCategory(value);
  return normalized;
};

exports.getProperties = async (req, res) => {
  const rawCategory = req.query.category?.trim();
  const normalizedCategory = getNormalizedCategory(rawCategory);

  if (rawCategory && !normalizedCategory) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  const query = normalizedCategory ? { category: normalizedCategory } : {};
  const properties = await Property.find(query).populate('owner', 'name email');
  res.json(properties);
};

exports.getPropertyById = async (req, res) => {
  const property = await Property.findById(req.params.id).populate('owner', 'name email');
  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }
  res.json(property);
};

exports.createProperty = async (req, res) => {
  const {
    title,
    description,
    condition,
    price,
    replacementValue,
    location,
    availability,
  } = req.body;

  const normalizedCategory = getNormalizedCategory(req.body.category);

  if (!title?.trim() || !description?.trim() || !location?.trim() || !price || !replacementValue) {
    return res.status(400).json({ message: 'Title, description, price, replacement value, and location are required.' });
  }

  if (!normalizedCategory) {
    return res.status(400).json({ message: 'A valid category is required.' });
  }

  if (!allowedCategories.includes(normalizedCategory)) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  const parsedPrice = Number(price);
  const parsedReplacementValue = Number(replacementValue);
  if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: 'Price must be a valid number greater than 0.' });
  }
  if (Number.isNaN(parsedReplacementValue) || parsedReplacementValue <= 0) {
    return res.status(400).json({ message: 'Replacement value must be a valid number greater than 0.' });
  }

  const images = (req.files || []).map((file) => `${req.protocol}://${req.get('host')}/uploads/${file.filename}`);

  const property = await Property.create({
    title: title.trim(),
    description: description.trim(),
    category: normalizedCategory,
    condition,
    price: parsedPrice,
    replacementValue: parsedReplacementValue,
    location: location.trim(),
    availability: availability === 'true' || availability === true,
    status: 'pending',
    featured: false,
    images,
    imageUrl: images[0] || '',
    address: location.trim(),
    rent: parsedPrice,
    owner: req.user.id,
  });

  res.status(201).json(property);
};

exports.updateProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }
  if (property.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized to update this property' });
  }

  const normalizedCategory = req.body.category === undefined ? property.category : getNormalizedCategory(req.body.category);

  if (req.body.category !== undefined && !normalizedCategory) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  if (req.body.category !== undefined && !allowedCategories.includes(normalizedCategory)) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  const updates = {
    title: req.body.title ?? property.title,
    description: req.body.description ?? property.description,
    category: normalizedCategory,
    condition: req.body.condition ?? property.condition,
    price: req.body.price !== undefined ? Number(req.body.price) : property.price,
    replacementValue:
      req.body.replacementValue !== undefined
        ? Number(req.body.replacementValue)
        : property.replacementValue,
    location: req.body.location ?? property.location,
    availability:
      req.body.availability !== undefined
        ? req.body.availability === 'true' || req.body.availability === true
        : property.availability,
    images: req.body.images || property.images,
    imageUrl: property.imageUrl || property.images?.[0] || '',
    address: req.body.location ?? property.address,
    rent: req.body.price !== undefined ? Number(req.body.price) : property.rent,
    instantBook:
      typeof req.body.instantBook === 'boolean' ? req.body.instantBook : property.instantBook,
  };

  const updatedProperty = await Property.findByIdAndUpdate(req.params.id, updates, {
    new: true,
  });
  res.json(updatedProperty);
};

exports.deleteProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }
  if (property.owner.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized to delete this property' });
  }

  await property.remove();
  res.json({ message: 'Property removed successfully' });
};

exports.getMyProperties = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const properties = await Property.find({ owner: req.user._id })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    // Return empty array if none found to keep UI simple
    if (!properties || properties.length === 0) {
      return res.json([]);
    }

    res.json(properties);
  } catch (error) {
    console.error('getMyProperties error:', error.message);
    res.status(500).json({ message: 'Server error while fetching properties' });
  }
};
