import React from 'react';
import styles from './GoalPreferences.module.css';
import { UserPreferences } from '../types/recipe';

const GOAL_OPTIONS = ['Cut', 'Maintain', 'Bulk'] as const;
const sliderPosition = (index: number) => `${(index / (GOAL_OPTIONS.length - 1)) * 100}%`;

type GoalPreferencesProps = {
  preferences: UserPreferences;
  onGoalChange: (index: number) => void;
  onRecommended: () => void;
};

export const GoalPreferences: React.FC<GoalPreferencesProps> = ({
  preferences,
  onGoalChange,
  onRecommended,
}) => (
  <div className={styles.container}>
    <h1 className={styles.title}>My Goals</h1>
    <p className={styles.subtitle}>Dial in how you want to feel and we will handle the macros.</p>

    <section className={styles.section}>
      <p className={styles.sectionLabel}>Focus</p>
      <div className={styles.sliderWrapper}>
        <div className={styles.sliderTrack}>
          <div className={styles.sliderThumb} style={{ left: sliderPosition(preferences.goalIndex) }} />
        </div>
        <div className={styles.sliderLabels}>
          {GOAL_OPTIONS.map((option, index) => (
            <button key={option} className={styles.sliderLabelWrapper} onClick={() => onGoalChange(index)} type="button">
              <span className={`${styles.sliderLabel} ${index === preferences.goalIndex ? styles.sliderLabelActive : ''}`}>
                {option}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>

    <section className={styles.section}>
      <p className={styles.sectionLabel}>Diet Type</p>
      <div className={styles.dietPill}>
        <span className={styles.dietText}>{preferences.dietType}</span>
      </div>
    </section>

    <section className={styles.section}>
      <p className={styles.sectionLabel}>Daily Targets</p>
      <div className={styles.macrosGrid}>
        <div className={styles.macroCard}>
          <p className={styles.macroValue}>{preferences.dailyMacros.calories}</p>
          <p className={styles.macroLabel}>Calories</p>
        </div>
        <div className={styles.macroCard}>
          <p className={styles.macroValue}>{preferences.dailyMacros.protein}g</p>
          <p className={styles.macroLabel}>Protein</p>
        </div>
        <div className={styles.macroCard}>
          <p className={styles.macroValue}>{preferences.dailyMacros.carbs}g</p>
          <p className={styles.macroLabel}>Carbs</p>
        </div>
        <div className={styles.macroCard}>
          <p className={styles.macroValue}>{preferences.dailyMacros.fat}g</p>
          <p className={styles.macroLabel}>Fat</p>
        </div>
      </div>
    </section>

    <button className={styles.button} onClick={onRecommended} type="button">
      Recommended Recipes
    </button>
  </div>
);
