import React from 'react';
import styles from './BottomActionsBar.module.css';

export type BottomNavAction = {
  label: string;
  onPress: () => void;
};

type BottomActionsBarProps = {
  actions: BottomNavAction[];
  onAddPress: () => void;
};

export const BottomActionsBar: React.FC<BottomActionsBarProps> = ({ actions, onAddPress }) => (
  <div className={styles.bottomSection}>
    <div className={styles.bottomButtons}>
      {actions.map((action) => (
        <button key={action.label} className={styles.bottomButton} onClick={action.onPress} type="button">
          {action.label}
        </button>
      ))}
    </div>
    <button className={styles.addButton} onClick={onAddPress} type="button" aria-label="Add Recipe">
      +
    </button>
  </div>
);
