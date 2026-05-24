const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
    },
    description: {
      type: String,
      required: [true, 'Property description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
    },
    price: {
      type: Number,
      required: [true, 'Rental price is required'],
    },
    replacementValue: {
      type: Number,
      required: [true, 'Replacement value is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
    },
    availability: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'pending',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    images: [
      {
        type: String,
      },
    ],
    address: {
      type: String,
      default: '',
    },
    rent: {
      type: Number,
      default: 0,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    bedrooms: {
      type: Number,
      default: 0,
    },
    bathrooms: {
      type: Number,
      default: 0,
    },
    instantBook: {
      type: Boolean,
      default: false,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Property', propertySchema);
