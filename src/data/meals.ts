import type { FoodItem } from '@/types';

const IMG = {
  oatmeal: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=600&q=80',
  eggs: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&q=80',
  avocado: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=600&q=80',
  berries: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=600&q=80',
  salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80',
  bowl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',
  chicken: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=600&q=80',
  salmon: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80',
  quinoa: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=600&q=80',
  pasta: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&q=80',
  soup: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=80',
  wrap: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80',
  nuts: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&q=80',
  yogurt: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=80',
  smoothie: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&q=80',
  tofu: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80',
  steak: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80',
  eggs2: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80',
  banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&q=80',
  hummus: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80',
  rice: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80',
  turkey: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600&q=80',
};

type MealSeed = Omit<FoodItem, 'id'>;

const mealSeeds: MealSeed[] = [
  {
    name: 'Overnight Oats with Berries', image: IMG.oatmeal, serving: '1 bowl (350g)', calories: 420, protein: 18, carbs: 62, fat: 11, fiber: 9,
    category: 'Breakfast', tags: ['Vegetarian', 'High Fiber'], prepMinutes: 10,
    ingredients: ['Rolled oats', 'Greek yogurt', 'Mixed berries', 'Chia seeds', 'Almond milk'],
  },
  {
    name: 'Avocado Toast & Eggs', image: IMG.avocado, serving: '2 slices + 2 eggs', calories: 480, protein: 24, carbs: 38, fat: 26, fiber: 10,
    category: 'Breakfast', tags: ['High Protein', 'Vegetarian'], prepMinutes: 12,
    ingredients: ['Whole grain bread', 'Avocado', 'Eggs', 'Lemon juice', 'Chili flakes'],
  },
  {
    name: 'Greek Yogurt Parfait', image: IMG.yogurt, serving: '1 jar (300g)', calories: 350, protein: 28, carbs: 40, fat: 8, fiber: 5,
    category: 'Breakfast', tags: ['High Protein', 'Vegetarian', 'Quick'], prepMinutes: 5,
    ingredients: ['Greek yogurt', 'Granola', 'Blueberries', 'Honey'],
  },
  {
    name: 'Veggie Egg Scramble', image: IMG.eggs, serving: '1 plate', calories: 390, protein: 27, carbs: 18, fat: 24, fiber: 6,
    category: 'Breakfast', tags: ['High Protein', 'Vegetarian', 'Low Carb'], prepMinutes: 15,
    ingredients: ['Eggs', 'Spinach', 'Bell peppers', 'Onion', 'Olive oil'],
  },
  {
    name: 'Protein Smoothie Bowl', image: IMG.smoothie, serving: '1 bowl (400ml)', calories: 410, protein: 30, carbs: 52, fat: 9, fiber: 8,
    category: 'Breakfast', tags: ['High Protein', 'Vegetarian'], prepMinutes: 8,
    ingredients: ['Banana', 'Protein powder', 'Almond milk', 'Peanut butter', 'Strawberries'],
  },
  {
    name: 'Banana Peanut Butter Toast', image: IMG.banana, serving: '2 slices', calories: 380, protein: 14, carbs: 52, fat: 14, fiber: 7,
    category: 'Breakfast', tags: ['Vegetarian', 'Quick'], prepMinutes: 6,
    ingredients: ['Whole grain bread', 'Banana', 'Peanut butter', 'Cinnamon'],
  },
  {
    name: 'Grilled Chicken Quinoa Bowl', image: IMG.bowl, serving: '1 large bowl', calories: 610, protein: 48, carbs: 58, fat: 18, fiber: 11,
    category: 'Lunch', tags: ['High Protein', 'Gluten Free'], prepMinutes: 25,
    ingredients: ['Chicken breast', 'Quinoa', 'Broccoli', 'Cherry tomatoes', 'Olive oil'],
  },
  {
    name: 'Mediterranean Salad', image: IMG.salad, serving: '1 large plate', calories: 430, protein: 16, carbs: 32, fat: 27, fiber: 12,
    category: 'Lunch', tags: ['Vegetarian', 'Low Carb'], prepMinutes: 15,
    ingredients: ['Mixed greens', 'Feta cheese', 'Olives', 'Cucumber', 'Chickpeas', 'Olive oil'],
  },
  {
    name: 'Turkey & Avocado Wrap', image: IMG.wrap, serving: '1 wrap', calories: 520, protein: 38, carbs: 44, fat: 21, fiber: 9,
    category: 'Lunch', tags: ['High Protein'], prepMinutes: 12,
    ingredients: ['Whole wheat tortilla', 'Turkey breast', 'Avocado', 'Lettuce', 'Tomato', 'Greek yogurt'],
  },
  {
    name: 'Salmon Rice Bowl', image: IMG.rice, serving: '1 bowl', calories: 640, protein: 42, carbs: 62, fat: 24, fiber: 7,
    category: 'Lunch', tags: ['High Protein', 'Omega-3'], prepMinutes: 25,
    ingredients: ['Salmon fillet', 'Brown rice', 'Edamame', 'Cucumber', 'Soy sauce'],
  },
  {
    name: 'Chickpea & Veggie Bowl', image: IMG.tofu, serving: '1 bowl', calories: 480, protein: 20, carbs: 70, fat: 14, fiber: 15,
    category: 'Lunch', tags: ['Vegan', 'High Fiber'], prepMinutes: 20,
    ingredients: ['Chickpeas', 'Brown rice', 'Roasted vegetables', 'Tahini', 'Parsley'],
  },
  {
    name: 'Tuna & White Bean Salad', image: IMG.eggs2, serving: '1 plate', calories: 450, protein: 40, carbs: 34, fat: 16, fiber: 11,
    category: 'Lunch', tags: ['High Protein'], prepMinutes: 10,
    ingredients: ['Tuna', 'White beans', 'Red onion', 'Celery', 'Lemon dressing'],
  },
  {
    name: 'Baked Salmon with Greens', image: IMG.salmon, serving: '1 fillet + sides', calories: 580, protein: 45, carbs: 38, fat: 27, fiber: 9,
    category: 'Dinner', tags: ['High Protein', 'Omega-3', 'Gluten Free'], prepMinutes: 30,
    ingredients: ['Salmon fillet', 'Asparagus', 'Sweet potato', 'Garlic', 'Lemon'],
  },
  {
    name: 'Grilled Chicken & Veggies', image: IMG.chicken, serving: '1 plate', calories: 520, protein: 50, carbs: 40, fat: 16, fiber: 8,
    category: 'Dinner', tags: ['High Protein', 'Low Carb'], prepMinutes: 25,
    ingredients: ['Chicken breast', 'Zucchini', 'Bell pepper', 'Brown rice', 'Herbs'],
  },
  {
    name: 'Lean Beef Stir-Fry', image: IMG.steak, serving: '1 plate', calories: 620, protein: 44, carbs: 52, fat: 24, fiber: 7,
    category: 'Dinner', tags: ['High Protein'], prepMinutes: 25,
    ingredients: ['Lean beef', 'Broccoli', 'Carrots', 'Jasmine rice', 'Ginger'],
  },
  {
    name: 'Tofu & Broccoli Curry', image: IMG.tofu, serving: '1 bowl', calories: 500, protein: 26, carbs: 64, fat: 17, fiber: 12,
    category: 'Dinner', tags: ['Vegan', 'High Fiber'], prepMinutes: 30,
    ingredients: ['Firm tofu', 'Broccoli', 'Coconut milk', 'Brown rice', 'Curry paste'],
  },
  {
    name: 'Whole Wheat Pasta Primavera', image: IMG.pasta, serving: '1 plate', calories: 560, protein: 22, carbs: 82, fat: 16, fiber: 13,
    category: 'Dinner', tags: ['Vegetarian', 'High Fiber'], prepMinutes: 25,
    ingredients: ['Whole wheat pasta', 'Mixed vegetables', 'Parmesan', 'Garlic', 'Olive oil'],
  },
  {
    name: 'Lentil Soup & Salad', image: IMG.soup, serving: '1 bowl + side', calories: 440, protein: 22, carbs: 66, fat: 10, fiber: 16,
    category: 'Dinner', tags: ['Vegan', 'High Fiber'], prepMinutes: 30,
    ingredients: ['Red lentils', 'Carrots', 'Celery', 'Tomatoes', 'Side salad'],
  },
  {
    name: 'Turkey Meatball Bowl', image: IMG.turkey, serving: '1 bowl', calories: 590, protein: 46, carbs: 54, fat: 20, fiber: 8,
    category: 'Dinner', tags: ['High Protein'], prepMinutes: 30,
    ingredients: ['Ground turkey', 'Whole wheat breadcrumbs', 'Tomato sauce', 'Zucchini noodles'],
  },
  {
    name: 'Chicken & Quinoa Meal Prep', image: IMG.quinoa, serving: '1 container', calories: 600, protein: 50, carbs: 60, fat: 16, fiber: 10,
    category: 'Dinner', tags: ['High Protein', 'Meal Prep'], prepMinutes: 35,
    ingredients: ['Chicken thigh', 'Quinoa', 'Kale', 'Sweet pepper', 'Olive oil'],
  },
  {
    name: 'Almonds (Raw)', image: IMG.nuts, serving: '28g (1 handful)', calories: 160, protein: 6, carbs: 6, fat: 14, fiber: 4,
    category: 'Snack', tags: ['Vegan', 'Quick'], prepMinutes: 0, ingredients: ['Almonds'],
  },
  {
    name: 'Hummus & Veggie Sticks', image: IMG.hummus, serving: '1 portion', calories: 220, protein: 8, carbs: 24, fat: 11, fiber: 7,
    category: 'Snack', tags: ['Vegan', 'High Fiber'], prepMinutes: 5,
    ingredients: ['Hummus', 'Carrot sticks', 'Cucumber', 'Celery'],
  },
  {
    name: 'Protein Shake', image: IMG.smoothie, serving: '1 shaker (400ml)', calories: 180, protein: 30, carbs: 12, fat: 2, fiber: 1,
    category: 'Snack', tags: ['High Protein', 'Quick'], prepMinutes: 3,
    ingredients: ['Whey or plant protein', 'Water or milk', 'Ice'],
  },
  {
    name: 'Apple & Peanut Butter', image: IMG.banana, serving: '1 apple + 15g', calories: 190, protein: 5, carbs: 27, fat: 8, fiber: 6,
    category: 'Snack', tags: ['Vegetarian', 'Quick'], prepMinutes: 3,
    ingredients: ['Apple', 'Peanut butter'],
  },
  {
    name: 'Cottage Cheese & Berries', image: IMG.berries || IMG.yogurt, serving: '1 bowl', calories: 200, protein: 22, carbs: 18, fat: 5, fiber: 4,
    category: 'Snack', tags: ['High Protein', 'Vegetarian'], prepMinutes: 4,
    ingredients: ['Cottage cheese', 'Mixed berries', 'Cinnamon'],
  },
  {
    name: 'Dark Chocolate (85%)', image: IMG.nuts, serving: '20g', calories: 120, protein: 2, carbs: 9, fat: 9, fiber: 3,
    category: 'Snack', tags: ['Vegan', 'Quick'], prepMinutes: 0, ingredients: ['Dark chocolate'],
  },
];

export const meals: FoodItem[] = mealSeeds.map((meal, index) => ({ ...meal, id: `meal_${String(index + 1).padStart(3, '0')}` }));

export const foodsByCategory = (category: FoodItem['category']) => meals.filter((meal) => meal.category === category);

// Quick-add food database for the calorie tracker (per single serving).
export const quickFoods: Array<Omit<FoodItem, 'id' | 'image' | 'ingredients' | 'tags' | 'prepMinutes'>> = [
  { name: 'Banana', serving: '1 medium (118g)', calories: 105, protein: 1, carbs: 27, fat: 0, fiber: 3, category: 'Snack' },
  { name: 'Apple', serving: '1 medium (182g)', calories: 95, protein: 0, carbs: 25, fat: 0, fiber: 4, category: 'Snack' },
  { name: 'Egg (boiled)', serving: '1 large', calories: 78, protein: 6, carbs: 1, fat: 5, fiber: 0, category: 'Breakfast' },
  { name: 'Chicken breast (grilled)', serving: '100g', calories: 165, protein: 31, carbs: 0, fat: 4, fiber: 0, category: 'Lunch' },
  { name: 'Brown rice (cooked)', serving: '1 cup (195g)', calories: 216, protein: 5, carbs: 45, fat: 2, fiber: 4, category: 'Dinner' },
  { name: 'Greek yogurt (plain)', serving: '170g', calories: 100, protein: 17, carbs: 6, fat: 0, fiber: 0, category: 'Breakfast' },
  { name: 'Almonds', serving: '28g', calories: 160, protein: 6, carbs: 6, fat: 14, fiber: 4, category: 'Snack' },
  { name: 'Salmon (baked)', serving: '100g', calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, category: 'Dinner' },
  { name: 'Broccoli (steamed)', serving: '1 cup', calories: 55, protein: 4, carbs: 11, fat: 1, fiber: 5, category: 'Dinner' },
  { name: 'Avocado', serving: 'half (100g)', calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 7, category: 'Snack' },
  { name: 'Oats (dry)', serving: '40g', calories: 150, protein: 5, carbs: 27, fat: 3, fiber: 4, category: 'Breakfast' },
  { name: 'Protein shake', serving: '400ml', calories: 180, protein: 30, carbs: 12, fat: 2, fiber: 1, category: 'Snack' },
  { name: 'Whole wheat bread', serving: '1 slice', calories: 80, protein: 4, carbs: 14, fat: 1, fiber: 2, category: 'Breakfast' },
  { name: 'Sweet potato (baked)', serving: 'medium (150g)', calories: 135, protein: 2, carbs: 31, fat: 0, fiber: 5, category: 'Dinner' },
  { name: 'Cottage cheese', serving: '100g', calories: 98, protein: 11, carbs: 3, fat: 4, fiber: 0, category: 'Snack' },
  { name: 'Tuna (canned in water)', serving: '100g', calories: 116, protein: 26, carbs: 0, fat: 1, fiber: 0, category: 'Lunch' },
  { name: 'Quinoa (cooked)', serving: '1 cup', calories: 222, protein: 8, carbs: 39, fat: 4, fiber: 5, category: 'Lunch' },
  { name: 'Olive oil', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fat: 14, fiber: 0, category: 'Dinner' },
  { name: 'Whey protein powder', serving: '1 scoop (30g)', calories: 120, protein: 24, carbs: 3, fat: 1, fiber: 0, category: 'Snack' },
  { name: 'Blueberries', serving: '1 cup', calories: 84, protein: 1, carbs: 21, fat: 0, fiber: 4, category: 'Snack' },
];
