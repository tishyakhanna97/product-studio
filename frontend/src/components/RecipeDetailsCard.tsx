import React from 'react';
import styles from './RecipeDetailsCard.module.css';
import { Ingredient, MacroBreakdown } from '../types/recipe';

type RecipeDetailsCardProps = {
  title: string;
  macros: MacroBreakdown;
  ingredients: Ingredient[];
  servings: number;
  measurementLabel: string;
  onDecreaseServings: () => void;
  onIncreaseServings: () => void;
  onConvertMeasurement: () => void;
  onSubstitute: (ingredientName: string) => void;
};

export const RecipeDetailsCard: React.FC<RecipeDetailsCardProps> = ({
  title,
  macros,
  ingredients,
  servings,
  measurementLabel,
  onDecreaseServings,
  onIncreaseServings,
  onConvertMeasurement,
  onSubstitute,
}) => (
  <div className={styles.detailsCard}>
    <div className={styles.titleRow}>
      <div>
        <h2 className={styles.recipeTitle}>{title}</h2>
        <p className={styles.sectionLabel}>Ingredients</p>
      </div>
      <div className={styles.macroCard}>
        <p className={styles.macroTitle}>Macros</p>
        <p className={styles.macroLine}>Protein - {macros.protein}g</p>
        <p className={styles.macroLine}>Carbs - {macros.carbs}g</p>
        <p className={styles.macroLine}>Fats - {macros.fat}g</p>
      </div>
    </div>

    <div className={styles.servingsRow}>
      <button className={styles.servingButton} onClick={onDecreaseServings} type="button">
        -
      </button>
      <div className={styles.servingsInfo}>
        <p className={styles.servingsValue}>{servings}</p>
        <p className={styles.servingsLabel}>Servings</p>
      </div>
      <button className={styles.servingButton} onClick={onIncreaseServings} type="button">
        +
      </button>
      <button className={styles.measurementButton} onClick={onConvertMeasurement} type="button">
        <span className={styles.measurementText}>Convert Measurement Type</span>
        <span className={styles.measurementLabel}>{measurementLabel}</span>
      </button>
    </div>

    {ingredients.map((ingredient: Ingredient) => (
      <div key={ingredient.name} className={styles.ingredientRow}>
        <div>
          <p className={styles.ingredientName}>{ingredient.name}</p>
          <p className={styles.ingredientDetails}>{ingredient.details}</p>
        </div>
        <button
          className={styles.subButton}
          onClick={() => onSubstitute(ingredient.name)}
          aria-label={`Substitute ${ingredient.name}`}
          type="button"
        >
          Sub
        </button>
      </div>
    ))}
  </div>
);
