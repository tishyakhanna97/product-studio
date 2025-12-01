export type MacroBreakdown = {
  protein: number;
  carbs: number;
  fat: number;
};

export type Ingredient = {
  name: string;
  details: string;
};

export type RecipeDisplay = {
  title: string;
  servings: number;
  macros: MacroBreakdown;
  ingredients: Ingredient[];
};

export type SavedRecipe = {
  id: number;
  name: string;
  macros: MacroBreakdown;
};

export type RecipeDetailResponse = {
  id: number;
  name: string;
  macros: MacroBreakdown;
  ingredients: string[];
};

export type UserPreferences = {
  goalIndex: number;
  dietType: string;
  dailyMacros: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
};
