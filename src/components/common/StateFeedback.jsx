import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import styles from './StateFeedback.module.css';

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className={styles.emptyBox}>
      {Icon && (
        <div className={styles.iconCircle}>
          <Icon size={22} strokeWidth={1.75} />
        </div>
      )}
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description && <p className={styles.emptyDesc}>{description}</p>}
      {actionLabel && onAction && (
        <div className={styles.emptyAction}>
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load this section',
  message = 'Please check your connection and try again.',
  onRetry,
}) {
  return (
    <div className={styles.errorBox} role="alert">
      <AlertCircle size={22} className={styles.errorIcon} />
      <h3 className={styles.emptyTitle}>{title}</h3>
      <p className={styles.emptyDesc}>{message}</p>
      {onRetry && (
        <div className={styles.emptyAction}>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw size={14} />
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4, type = 'list' }) {
  if (type === 'cards') {
    return (
      <div className={styles.cardGrid}>
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className={styles.skeletonCard}>
            <div className={`${styles.shimmer} ${styles.skImage}`} />
            <div className={styles.skBody}>
              <div className={`${styles.shimmer} ${styles.skLineLg}`} />
              <div className={`${styles.shimmer} ${styles.skLineMd}`} />
              <div className={`${styles.shimmer} ${styles.skLineSm}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.listSkeleton}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className={styles.skeletonRow}>
          <div className={`${styles.shimmer} ${styles.skRowTitle}`} />
          <div className={`${styles.shimmer} ${styles.skRowMeta}`} />
        </div>
      ))}
    </div>
  );
}
