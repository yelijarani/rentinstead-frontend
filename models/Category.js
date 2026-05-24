const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    label: { type: String, trim: true },
    description: { type: String, trim: true, default: '' },
    emoji: { type: String, default: '✨' },
    accent: { type: String, default: 'from-emerald-500 to-lime-600' },
    group: { type: String, default: 'Custom' },
    isBuiltIn: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
