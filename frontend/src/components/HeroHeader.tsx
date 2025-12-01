import React from 'react';
import styles from './HeroHeader.module.css';

type HeroHeaderProps = {
  imageUri: string;
  onBack: () => void;
  onEdit: () => void;
  onMore: () => void;
};

export const HeroHeader: React.FC<HeroHeaderProps> = ({ imageUri, onBack, onEdit, onMore }) => (
  <div className={styles.hero} style={{ backgroundImage: `url(${imageUri})` }}>
    <div className={styles.heroShade} />
    <div className={styles.heroContent}>
      <div className={styles.heroBar}>
        <button className={styles.heroButton} onClick={onBack} type="button">
          {'< Back'}
        </button>
        <div className={styles.heroBarActions}>
          <button className={styles.heroButton} onClick={onEdit} type="button">
            Edit
          </button>
          <button className={styles.heroButton} onClick={onMore} type="button">
            ...
          </button>
        </div>
      </div>
    </div>
  </div>
);
