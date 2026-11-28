const mongoose = require('mongoose');

const categories = ['Cardio', 'Strength', 'Free Weights', 'Accessories', 'Recovery', 'Apparel'];
const conditions = ['New', 'Like new', 'Good', 'Fair'];

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000
    },
    brand: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    category: {
      type: String,
      required: true,
      enum: categories
    },
    condition: {
      type: String,
      required: true,
      enum: conditions
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
      max: 1000000
    },
    discountPrice: {
      type: Number,
      min: 0.01,
      max: 1000000,
      validate: {
        validator(value) {
          return value == null || value < this.price;
        },
        message: 'Discount price must be lower than the regular price.'
      }
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

equipmentSchema.index({ name: 'text', brand: 'text', description: 'text' });

module.exports = {
  Equipment: mongoose.model('Equipment', equipmentSchema),
  categories,
  conditions
};
