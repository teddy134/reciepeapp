import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'chef@example.com' },
    update: {},
    create: {
      username: 'chef',
      email: 'chef@example.com',
      password: hashedPassword,
      name: 'Chef Gordon',
    },
  });

  console.log('Created user:', user.username);

  // Dummy recipe data
  const recipes = [
    {
      title: 'Caramel Pancakes',
      description: 'Fluffy pancakes drizzled with homemade caramel sauce and topped with fresh berries.',
      ingredients: [
        '100 G Flour',
        '2 Eggs',
        '200 ml Milk',
        '50 G Sugar',
        '100 ml Heavy Cream',
        '1 tsp Vanilla Extract',
        'Fresh Strawberries',
        'Powdered Sugar'
      ],
      instructions: [
        'Mix all the ingredients together in a large bowl until smooth',
        'Keep pan on a low heat and pour small amounts of batter to form pancakes',
        'Cook for 2-3 minutes on each side until golden brown',
        'Make caramel sauce by heating sugar until melted and golden',
        'Stack pancakes and drizzle with caramel sauce',
        'Top with fresh strawberries and powdered sugar'
      ],
      image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',
      prepTime: 10,
      cookTime: 20,
      servings: 4,
      category: 'Breakfast',
      difficulty: 'Easy',
      tags: ['sweet', 'breakfast', 'dessert', 'caramel'],
      userId: user.id,
    },
    {
      title: 'Classic Margherita Pizza',
      description: 'A traditional Italian pizza with fresh mozzarella, tomatoes, and basil on a crispy crust.',
      ingredients: [
        '500 G Pizza Dough',
        '200 ml Tomato Sauce',
        '250 G Fresh Mozzarella',
        'Fresh Basil Leaves',
        '2 tbsp Olive Oil',
        '1 tsp Salt',
        '1 tsp Oregano'
      ],
      instructions: [
        'Preheat oven to 475°F (245°C)',
        'Roll out pizza dough on a floured surface',
        'Spread tomato sauce evenly over the dough',
        'Add torn mozzarella cheese',
        'Drizzle with olive oil and sprinkle with salt and oregano',
        'Bake for 12-15 minutes until crust is golden',
        'Top with fresh basil leaves before serving'
      ],
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80',
      prepTime: 20,
      cookTime: 15,
      servings: 2,
      category: 'Dinner',
      difficulty: 'Medium',
      tags: ['italian', 'vegetarian', 'pizza', 'dinner'],
      userId: user.id,
    },
    {
      title: 'Chicken Caesar Salad',
      description: 'Crispy romaine lettuce with grilled chicken, parmesan, and creamy Caesar dressing.',
      ingredients: [
        '2 Chicken Breasts',
        '1 Romaine Lettuce Head',
        '100 G Parmesan Cheese',
        '150 ml Caesar Dressing',
        '1 cup Croutons',
        '2 tbsp Olive Oil',
        'Salt and Pepper to taste'
      ],
      instructions: [
        'Season chicken breasts with salt, pepper, and olive oil',
        'Grill chicken for 6-7 minutes on each side until cooked through',
        'Let chicken rest, then slice into strips',
        'Wash and chop romaine lettuce',
        'Toss lettuce with Caesar dressing',
        'Top with chicken strips, parmesan, and croutons'
      ],
      image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80',
      prepTime: 15,
      cookTime: 15,
      servings: 2,
      category: 'Lunch',
      difficulty: 'Easy',
      tags: ['salad', 'chicken', 'healthy', 'protein'],
      userId: user.id,
    },
    {
      title: 'Chocolate Lava Cake',
      description: 'Decadent individual chocolate cakes with a gooey molten center.',
      ingredients: [
        '115 G Dark Chocolate',
        '115 G Butter',
        '2 Eggs',
        '2 Egg Yolks',
        '60 G Sugar',
        '40 G Flour',
        '1 tsp Vanilla Extract',
        'Powdered Sugar for dusting'
      ],
      instructions: [
        'Preheat oven to 425°F (220°C) and butter ramekins',
        'Melt chocolate and butter together',
        'Whisk eggs, egg yolks, and sugar until thick',
        'Fold in melted chocolate mixture and vanilla',
        'Gently fold in flour until just combined',
        'Pour into ramekins and bake for 12-14 minutes',
        'Let cool for 1 minute, then invert onto plates',
        'Dust with powdered sugar and serve immediately'
      ],
      image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80',
      prepTime: 15,
      cookTime: 14,
      servings: 4,
      category: 'Dessert',
      difficulty: 'Medium',
      tags: ['chocolate', 'dessert', 'molten', 'fancy'],
      userId: user.id,
    },
    {
      title: 'Avocado Toast',
      description: 'Simple and healthy avocado toast with a perfectly poached egg on top.',
      ingredients: [
        '2 Slices Sourdough Bread',
        '1 Ripe Avocado',
        '2 Eggs',
        '1 tbsp Lemon Juice',
        'Red Pepper Flakes',
        'Salt and Pepper to taste',
        'Fresh Herbs (optional)'
      ],
      instructions: [
        'Toast bread until golden and crispy',
        'Mash avocado with lemon juice, salt, and pepper',
        'Poach eggs in simmering water for 3-4 minutes',
        'Spread mashed avocado on toast',
        'Top with poached egg',
        'Sprinkle with red pepper flakes and fresh herbs'
      ],
      image: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=800&q=80',
      prepTime: 5,
      cookTime: 10,
      servings: 1,
      category: 'Breakfast',
      difficulty: 'Easy',
      tags: ['healthy', 'avocado', 'quick', 'vegetarian'],
      userId: user.id,
    },
    {
      title: 'Spaghetti Carbonara',
      description: 'Creamy Italian pasta with bacon, eggs, and parmesan cheese.',
      ingredients: [
        '400 G Spaghetti',
        '200 G Bacon or Pancetta',
        '4 Egg Yolks',
        '100 G Parmesan Cheese',
        '2 Garlic Cloves',
        'Black Pepper to taste',
        'Salt for pasta water'
      ],
      instructions: [
        'Cook spaghetti in salted boiling water until al dente',
        'Fry bacon until crispy, add minced garlic',
        'Whisk egg yolks with grated parmesan',
        'Drain pasta, reserving 1 cup pasta water',
        'Remove pan from heat, add pasta to bacon',
        'Add egg mixture and pasta water, toss quickly',
        'Serve immediately with extra parmesan and black pepper'
      ],
      image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&q=80',
      prepTime: 10,
      cookTime: 20,
      servings: 4,
      category: 'Dinner',
      difficulty: 'Medium',
      tags: ['italian', 'pasta', 'comfort-food', 'creamy'],
      userId: user.id,
    },
  ];

  // Create recipes
  for (const recipe of recipes) {
    const created = await prisma.recipe.create({
      data: {
        ...recipe,
        ingredients: JSON.stringify(recipe.ingredients),
        instructions: JSON.stringify(recipe.instructions),
        tags: JSON.stringify(recipe.tags || []),
      },
    });
    console.log('Created recipe:', created.title);
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
