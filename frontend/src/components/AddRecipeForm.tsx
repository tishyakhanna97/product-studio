import React from 'react';
import styles from './AddRecipeForm.module.css';

type AddRecipeFormProps = {
  url: string;
  onChangeUrl: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

export const AddRecipeForm: React.FC<AddRecipeFormProps> = ({ url, onChangeUrl, onSubmit, onCancel }) => (
  <div className={styles.container}>
    <button className={styles.backButton} onClick={onCancel} type="button">
      ← Back
    </button>
    <h1 className={styles.title}>Add Recipe</h1>
    <p className={styles.subtitle}>Paste any TikTok URL and we will fetch the recipe + macros.</p>
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <input
        className={styles.input}
        placeholder="https://www.tiktok.com/..."
        value={url}
        onChange={(e) => onChangeUrl(e.target.value)}
        autoCapitalize="none"
        inputMode="url"
        type="url"
        required
      />
      <button className={styles.submitButton} type="submit">
        Parse Recipe
      </button>
    </form>
  </div>
);
