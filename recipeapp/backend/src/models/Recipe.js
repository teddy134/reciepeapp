import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a recipe title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    ingredients: {
      type: [String],
      required: [true, 'Please provide at least one ingredient'],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'Recipe must have at least one ingredient',
      },
    },
    instructions: {
      type: [String],
      required: [true, 'Please provide cooking instructions'],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'Recipe must have at least one instruction step',
      },
    },
    image: {
      type: String,
      default: 'https://via.placeholder.com/400x300?text=Recipe+Image',
    },
    prepTime: {
      type: Number,
      min: [0, 'Prep time cannot be negative'],
    },
    cookTime: {
      type: Number,
      min: [0, 'Cook time cannot be negative'],
    },
    servings: {
      type: Number,
      min: [1, 'Servings must be at least 1'],
      default: 1,
    },
    category: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Beverage', 'Other'],
      default: 'Other',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for searching recipes
recipeSchema.index({ title: 'text', description: 'text' });

const Recipe = mongoose.model('Recipe', recipeSchema);

export default Recipe;
