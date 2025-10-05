import type { ReactNode } from 'react';
import classNames from 'classnames';
import styles from './StatCard.module.scss';

interface StatCardProps {
  title: string;
  value: string;
  caption?: string;
  trendLabel?: string;
  trendValue?: string;
  trendPositive?: boolean;
  icon: ReactNode;
}

const StatCard = ({
  title,
  value,
  caption,
  trendLabel,
  trendValue,
  trendPositive = true,
  icon
}: StatCardProps) => (
  <article className={styles.card} data-card>
    <div className={styles.icon}>{icon}</div>
    <div className={styles.content}>
      <span className={styles.title}>{title}</span>
      <strong className={styles.value}>{value}</strong>
      {caption && <p className={styles.caption}>{caption}</p>}
    </div>
    {trendValue && (
      <div
        className={classNames(styles.trend, {
          [styles.positive]: trendPositive,
          [styles.negative]: !trendPositive
        })}
      >
        <span>{trendLabel ?? 'Change'}</span>
        <strong>{trendValue}</strong>
      </div>
    )}
  </article>
);

export default StatCard;
