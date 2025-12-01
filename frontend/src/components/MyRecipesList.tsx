import React from 'react';
import styles from './MyRecipesList.module.css';
import { SavedRecipe } from '../types/recipe';

type MyRecipesListProps = {
  recipes: SavedRecipe[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectRecipe: (id: number) => void;
  onAddRecipe: () => void;
};

export const MyRecipesList: React.FC<MyRecipesListProps> = ({
  recipes,
  loading,
  error,
  onRefresh,
  onSelectRecipe,
  onAddRecipe,
}) => (
  <div className={styles.container}>
    <h1 className={styles.title}>My Recipes</h1>
    <p className={styles.subtitle}>Saved dishes tailored for your macro goals.</p>

    {loading && (
      <div className={styles.loadingRow}>
        <span className={styles.spinner} aria-hidden />
        <p className={styles.loadingText}>Loading recipes...</p>
      </div>
    )}

    {error && (
      <div className={styles.errorBox}>
        <p className={styles.errorText}>{error}</p>
        <button className={styles.retryButton} onClick={onRefresh} type="button">
          Try again
        </button>
      </div>
    )}

    {!loading && !error && recipes.length === 0 && (
      <p className={styles.emptyState}>No saved recipes yet.</p>
    )}

    {recipes.map((recipe) => (
      <button
        key={recipe.id}
        className={styles.recipeCard}
        onClick={() => onSelectRecipe(recipe.id)}
        type="button"
      >
        <p className={styles.recipeName}>{recipe.name}</p>
        <div className={styles.macrosRow}>
          <span className={styles.macroLabel}>
            Protein: <span className={styles.macroValue}>{recipe.macros.protein}g</span>
          </span>
          <span className={styles.macroLabel}>
            Carbs: <span className={styles.macroValue}>{recipe.macros.carbs}g</span>
          </span>
          <span className={styles.macroLabel}>
            Fats: <span className={styles.macroValue}>{recipe.macros.fat}g</span>
          </span>
        </div>
      </button>
    ))}

    {!loading && (
      <button className={styles.refreshButton} onClick={onRefresh} type="button">
        Refresh
      </button>
    )}

    <button className={styles.addButton} onClick={onAddRecipe} type="button">
      + Add Recipe
    </button>
  </div>
);
