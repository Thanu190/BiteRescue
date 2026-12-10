import styles from './StatusBadge.module.css';

const STATUS_CLASS_MAP = {
  Available: 'available',
  Pending: 'pending',
  Requested: 'pending',
  Approved: 'approved',
  'Picked up': 'picked',
  Completed: 'completed',
  Rejected: 'rejected',
  Cancelled: 'rejected',
  Expired: 'rejected',
  Unavailable: 'draft',
  Draft: 'draft',
};

export function StatusBadge({ status }) {
  const tone = STATUS_CLASS_MAP[status] || 'draft';

  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {status}
    </span>
  );
}
