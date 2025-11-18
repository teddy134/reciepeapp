import express from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../config/prisma.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// @route   POST /api/recipes/upload
// @desc    Upload recipe image
// @access  Private
router.post('/upload', protect, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image file' });
    }

    // Return the URL path to access the uploaded image
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    res.json({
      message: 'Image uploaded successfully',
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/recipes
// @desc    Get all recipes
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, difficulty, page = 1, limit = 10 } = req.query;

    const where = {};

    // Text search (SQLite doesn't support case-insensitive mode)
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    // Filter by category
    if (category) {
      where.category = category;
    }

    // Filter by difficulty
    if (difficulty) {
      where.difficulty = difficulty;
    }

    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const [recipes, count] = await Promise.all([
      prisma.recipe.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.recipe.count({ where }),
    ]);

    // Parse JSON fields
    const parsedRecipes = recipes.map(recipe => ({
      ...recipe,
      ingredients: JSON.parse(recipe.ingredients),
      instructions: JSON.parse(recipe.instructions),
      tags: JSON.parse(recipe.tags || '[]'),
    }));

    res.json({
      recipes: parsedRecipes,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalRecipes: count,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/recipes/saved/me
// @desc    Get all saved recipes for the current user
// @access  Private
router.get('/saved/me', protect, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        savedRecipes: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                name: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Parse JSON fields
    const parsedRecipes = user.savedRecipes.map(recipe => ({
      ...recipe,
      ingredients: JSON.parse(recipe.ingredients),
      instructions: JSON.parse(recipe.instructions),
      tags: JSON.parse(recipe.tags || '[]'),
    }));

    res.json(parsedRecipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/recipes/user/:userId
// @desc    Get all recipes by a specific user
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const recipes = await prisma.recipe.findMany({
      where: { userId: req.params.userId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Parse JSON fields
    const parsedRecipes = recipes.map(recipe => ({
      ...recipe,
      ingredients: JSON.parse(recipe.ingredients),
      instructions: JSON.parse(recipe.instructions),
      tags: JSON.parse(recipe.tags || '[]'),
    }));

    res.json(parsedRecipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/recipes/:id
// @desc    Get recipe by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            name: true,
          },
        },
      },
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Parse JSON fields
    const parsedRecipe = {
      ...recipe,
      ingredients: JSON.parse(recipe.ingredients),
      instructions: JSON.parse(recipe.instructions),
      tags: JSON.parse(recipe.tags || '[]'),
    };

    res.json(parsedRecipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/recipes
// @desc    Create a new recipe
// @access  Private
router.post(
  '/',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('ingredients')
      .isArray({ min: 1 })
      .withMessage('At least one ingredient is required'),
    body('instructions')
      .isArray({ min: 1 })
      .withMessage('At least one instruction is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      ingredients,
      instructions,
      image,
      prepTime,
      cookTime,
      servings,
      category,
      difficulty,
      tags,
    } = req.body;

    try {
      const recipe = await prisma.recipe.create({
        data: {
          title,
          description,
          ingredients: JSON.stringify(ingredients),
          instructions: JSON.stringify(instructions),
          image,
          prepTime,
          cookTime,
          servings,
          category,
          difficulty,
          tags: JSON.stringify(tags || []),
          userId: req.user.id,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
        },
      });

      // Parse JSON fields for response
      const parsedRecipe = {
        ...recipe,
        ingredients: JSON.parse(recipe.ingredients),
        instructions: JSON.parse(recipe.instructions),
        tags: JSON.parse(recipe.tags || '[]'),
      };

      res.status(201).json(parsedRecipe);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// @route   PUT /api/recipes/:id
// @desc    Update a recipe
// @access  Private
router.put('/:id', protect, async (req, res) => {
  const {
    title,
    description,
    ingredients,
    instructions,
    image,
    prepTime,
    cookTime,
    servings,
    category,
    difficulty,
    tags,
  } = req.body;

  try {
    let recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if user owns the recipe
    if (recipe.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this recipe' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (ingredients) updateData.ingredients = JSON.stringify(ingredients);
    if (instructions) updateData.instructions = JSON.stringify(instructions);
    if (image) updateData.image = image;
    if (prepTime !== undefined) updateData.prepTime = prepTime;
    if (cookTime !== undefined) updateData.cookTime = cookTime;
    if (servings !== undefined) updateData.servings = servings;
    if (category) updateData.category = category;
    if (difficulty) updateData.difficulty = difficulty;
    if (tags) updateData.tags = JSON.stringify(tags);

    recipe = await prisma.recipe.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    });

    // Parse JSON fields
    const parsedRecipe = {
      ...recipe,
      ingredients: JSON.parse(recipe.ingredients),
      instructions: JSON.parse(recipe.instructions),
      tags: JSON.parse(recipe.tags || '[]'),
    };

    res.json(parsedRecipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/recipes/:id
// @desc    Delete a recipe
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if user owns the recipe
    if (recipe.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this recipe' });
    }

    await prisma.recipe.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Recipe deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/recipes/:id/save
// @desc    Save a recipe to user's saved recipes
// @access  Private
router.post('/:id/save', protect, async (req, res) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if already saved
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        savedRecipes: {
          where: { id: req.params.id },
        },
      },
    });

    if (user.savedRecipes.length > 0) {
      return res.status(400).json({ message: 'Recipe already saved' });
    }

    // Add recipe to savedRecipes
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        savedRecipes: {
          connect: { id: req.params.id },
        },
      },
    });

    res.json({ message: 'Recipe saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/recipes/:id/save
// @desc    Remove a recipe from user's saved recipes
// @access  Private
router.delete('/:id/save', protect, async (req, res) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
    });

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Remove recipe from savedRecipes
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        savedRecipes: {
          disconnect: { id: req.params.id },
        },
      },
    });

    res.json({ message: 'Recipe removed from saved recipes' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
