'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AddRecipeForm } from '@/components/AddRecipeForm';
import { BottomActionsBar } from '@/components/BottomActionsBar';
import { GoalPreferences } from '@/components/GoalPreferences';
import { HeroHeader } from '@/components/HeroHeader';
import { MyRecipesList } from '@/components/MyRecipesList';
import { RecipeDetailsCard } from '@/components/RecipeDetailsCard';
import preferencesData from '@/data/userPreferences.json';
import { RecipeDetailResponse, RecipeDisplay, SavedRecipe, UserPreferences } from '@/types/recipe';
import styles from './page.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const heroImages: Record<number | 'default', string> = {
  1: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1200&q=80',
  2: 'https://images.unsplash.com/photo-1475855961101-849941a1ff80?auto=format&fit=crop&w=1200&q=80',
  3: 'https://images.unsplash.com/photo-1514515401273-7987aaa6e74a?auto=format&fit=crop&w=1200&q=80',
  4: 'https://images.unsplash.com/photo-1481391032119-d89fee407e44?auto=format&fit=crop&w=1200&q=80',
  5: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=1200&q=80',
  default: 'https://images.unsplash.com/photo-1456406644174-8ddd4cd52a06?auto=format&fit=crop&w=1200&q=80',
};

const defaultRecipe: RecipeDisplay = {
  title: 'Tofu with Beef',
  servings: 4,
  macros: {
    protein: 37,
    carbs: 51,
    fat: 13,
  },
  ingredients: [
    { name: 'Beef 96% Lean', details: '1 lb' },
    { name: 'Tofu Extra Firm', details: '1 block' },
    { name: 'Yellow Onion', details: '1 cup, diced' },
    { name: 'Avocado', details: '1 medium' },
    { name: 'Romaine Lettuce', details: '2 cups, chopped' },
    { name: 'Cucumber', details: '1 medium, chopped' },
  ],
};

type ViewMode = 'list' | 'add' | 'detail' | 'goals';

const parseIngredients = (items: string[] = []) =>
  items.map((item) => {
    const [name, ...rest] = item.split('-');
    return {
      name: name.trim(),
      details: rest.join('-').trim(),
    };
  });

const mapDetailToDisplay = (detail: RecipeDetailResponse): RecipeDisplay => ({
  title: detail.name,
  servings: defaultRecipe.servings,
  macros: detail.macros,
  ingredients: parseIngredients(detail.ingredients),
});

export default function HomePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [servings, setServings] = useState(defaultRecipe.servings);
  const [isMetric, setIsMetric] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<RecipeDisplay>(defaultRecipe);
  const [currentHero, setCurrentHero] = useState(heroImages.default);
  const [url, setUrl] = useState('');
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [recipesLoading, setRecipesLoading] = useState(false);
  const [recipesError, setRecipesError] = useState<string | null>(null);
  const [hasLoadedRecipes, setHasLoadedRecipes] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>(preferencesData as UserPreferences);

  const measurementLabel = useMemo(() => (isMetric ? 'Metric' : 'US Customary'), [isMetric]);

  const adjustServings = (delta: number) => {
    setServings((prev) => Math.max(1, prev + delta));
  };

  const handleConvertMeasurement = () => {
    setIsMetric((prev) => {
      const next = !prev;
      window.alert(`Now using ${next ? 'Metric' : 'US Customary'} units.`);
      return next;
    });
  };

  const handleSubstitute = (ingredient: string) => {
    window.alert(`We will suggest swaps for ${ingredient} soon!`);
  };

  const handleBack = () => {
    setViewMode('list');
    setDetailError(null);
  };

  const handleSubmitUrl = () => {
    if (!url.trim()) {
      window.alert('Paste a TikTok URL first!');
      return;
    }

    window.alert(`Pretending to parse:\n${url}`);
    setUrl('');
  };

  const loadRecipes = useCallback(async () => {
    setRecipesLoading(true);
    setRecipesError(null);
    try {
      const response = await fetch(`${API_URL}/recipes`);
      if (!response.ok) {
        throw new Error('Unable to load recipes right now.');
      }
      const data: SavedRecipe[] = await response.json();
      setSavedRecipes(data);
      setHasLoadedRecipes(true);
    } catch (err: any) {
      setRecipesError(err?.message || 'Unable to load recipes right now.');
    } finally {
      setRecipesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedRecipes) {
      loadRecipes();
    }
  }, [hasLoadedRecipes, loadRecipes]);

  const openRecipeDetail = useCallback(async (recipeId: number) => {
    setViewMode('detail');
    setDetailError(null);
    setDetailLoading(true);
    try {
      const response = await fetch(`${API_URL}/recipes/${recipeId}`);
      if (!response.ok) {
        throw new Error('Unable to load that recipe right now.');
      }
      const data: RecipeDetailResponse = await response.json();
      const displayRecipe = mapDetailToDisplay(data);
      setCurrentRecipe(displayRecipe);
      setServings(displayRecipe.servings);
      setIsMetric(false);
      setCurrentHero(heroImages[recipeId] || heroImages.default);
    } catch (err: any) {
      setDetailError(err?.message || 'Unable to load that recipe right now.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleGoalPreferenceChange = (index: number) => {
    setPreferences((prev) => ({
      ...prev,
      goalIndex: index,
    }));
  };

  const navActions = [
    { label: 'My Recipes', onPress: () => setViewMode('list') },
    { label: 'My Goals', onPress: () => setViewMode('goals') },
    { label: 'Feed', onPress: () => window.alert('Fresh inspo on the way!') },
    { label: 'Settings', onPress: () => window.alert('Settings coming soon!') },
  ];

  const renderContent = () => {
    if (viewMode === 'add') {
      return (
        <div className={styles.contentBlock}>
          <AddRecipeForm url={url} onChangeUrl={setUrl} onSubmit={handleSubmitUrl} onCancel={handleBack} />
        </div>
      );
    }

    if (viewMode === 'list') {
      return (
        <div className={styles.contentBlock}>
          <MyRecipesList
            recipes={savedRecipes}
            loading={recipesLoading}
            error={recipesError}
            onRefresh={loadRecipes}
            onSelectRecipe={openRecipeDetail}
            onAddRecipe={() => setViewMode('add')}
          />
        </div>
      );
    }

    if (viewMode === 'goals') {
      return (
        <div className={styles.contentBlock}>
          <GoalPreferences
            preferences={preferences}
            onGoalChange={handleGoalPreferenceChange}
            onRecommended={() => setViewMode('list')}
          />
        </div>
      );
    }

    return (
      <div className={styles.detailContainer}>
        <HeroHeader
          imageUri={currentHero}
          onBack={handleBack}
          onEdit={() => window.alert('Edit coming soon!')}
          onMore={() => window.alert('More options soon!')}
        />

        {detailError && <p className={styles.error}>{detailError}</p>}

        {detailLoading ? (
          <div className={styles.detailLoading}>
            <span className={styles.spinner} aria-hidden />
            <p className={styles.loadingText}>Loading recipe...</p>
          </div>
        ) : (
          <RecipeDetailsCard
            title={currentRecipe.title}
            macros={currentRecipe.macros}
            ingredients={currentRecipe.ingredients}
            servings={servings}
            measurementLabel={measurementLabel}
            onDecreaseServings={() => adjustServings(-1)}
            onIncreaseServings={() => adjustServings(1)}
            onConvertMeasurement={handleConvertMeasurement}
            onSubstitute={handleSubstitute}
          />
        )}
      </div>
    );
  };

  return (
    <main className={styles.page}>
      <div className={styles.shell}>{renderContent()}</div>
      <BottomActionsBar actions={navActions} onAddPress={() => setViewMode('add')} />
    </main>
  );
}
