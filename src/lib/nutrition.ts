import { foodsByCategory, meals } from '@/data/meals';
import type { FoodItem, MealPlan, UserProfile } from '@/types';
import { uid } from './utils';

function filtered(category: FoodItem['category'], diet: UserProfile['dietaryPreference'], allergies: string) {
  const allergyTerms = allergies.toLowerCase().split(/[,\s]+/).filter(Boolean);
  return foodsByCategory(category).filter((meal) => {
    if (allergyTerms.some((term) => meal.name.toLowerCase().includes(term) || meal.ingredients.some((i) => i.toLowerCase().includes(term)))) return false;
    if (diet === 'vegan') return meal.tags.includes('Vegan');
    if (diet === 'vegetarian') return meal.tags.includes('Vegetarian') || meal.tags.includes('Vegan');
    if (diet === 'high-protein') return meal.tags.includes('High Protein');
    return true;
  });
}

function pick(pool: FoodItem[], offset: number): FoodItem {
  if (!pool.length) return meals[0];
  return pool[Math.abs(offset) % pool.length];
}

export function generateMealPlan(profile: UserProfile, targets: { calories: number }, seed = 0): MealPlan {
  const diet = profile?.dietaryPreference ?? 'none';
  const allergies = profile?.foodAllergies ?? '';
  const breakfast = pick(filtered('Breakfast', diet, allergies), seed);
  const lunch = pick(filtered('Lunch', diet, allergies), seed + 2);
  const dinner = pick(filtered('Dinner', diet, allergies), seed + 4);
  const snackPool = filtered('Snack', diet, allergies);
  const snacks = [pick(snackPool, seed + 1), pick(snackPool, seed + 3)].filter(
    (item, i, arr) => arr.findIndex((x) => x.id === item.id) === i,
  );
  return {
    id: uid('mealplan'),
    createdAt: new Date().toISOString(),
    caloriesTarget: targets.calories,
    breakfast: { ...breakfast },
    lunch: { ...lunch },
    dinner: { ...dinner },
    snacks: snacks.map((s) => ({ ...s })),
    generatedFor: profile?.id ?? '',
  };
}

export function replacementMeals(currentId: string, category: FoodItem['category'], diet: UserProfile['dietaryPreference'], allergies: string) {
  return filtered(category, diet, allergies).filter((meal) => meal.id !== currentId);
}

export function totalMealCalories(plan: MealPlan | null) {
  if (!plan) return 0;
  return Math.round(plan.breakfast.calories + plan.lunch.calories + plan.dinner.calories + plan.snacks.reduce((sum, s) => sum + s.calories, 0));
}

export const nutritionDisclaimer =
  'FitPilot AI provides general nutrition information and is not medical advice. For personalized clinical guidance, consult a registered dietitian or healthcare professional.';
