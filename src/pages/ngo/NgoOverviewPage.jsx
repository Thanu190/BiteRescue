import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, ArrowRight, CheckSquare, Utensils } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { fetchNgoDashboardData } from '../../services/dashboardService';
import { formatQuantity, formatRelativeTime, formatTimeOnly } from '../../utils/formatters';
import styles from './NgoOverviewPage.module.css';

export function NgoOverviewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, loading, error, retry } = useAsync(
    () => fetchNgoDashboardData(user),
    [user]
  );

  if (loading) return <LoadingSkeleton rows={5} />;
  if (error || !data) return <ErrorState message={error} onRetry={retry} />;

  const {
    summary,
    availableListings: availableFoods,
    upcomingPickups: approvedPickups,
    recentActivity: notifications,
  } = data;
  const pendingRequestsCount = summary.pendingRequestsCount;
  const completedCount = summary.completedCollectionsCount;

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.greeting}>{user.organizationName}</h2>
          <p className={styles.subtext}>
            Service area: {user.serviceArea || 'Bengaluru'} · Coordinate nearby surplus pickups.
          </p>
        </div>

        <div className={styles.actions}>
          <Link to="/ngo/find-food">
            <Button variant="primary">
              <Search size={16} />
              Find available food
            </Button>
          </Link>
          <Link to="/ngo/approved">
            <Button variant="secondary">
              Approved pickups ({approvedPickups.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <section className={styles.summaryStrip} aria-label="NGO collection summary">
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Available food nearby</span>
          <span className={styles.summaryValue}>{availableFoods.length}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Pending requests</span>
          <span className={styles.summaryValue}>{pendingRequestsCount}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Approved pickups</span>
          <span className={styles.summaryValue}>{approvedPickups.length}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Completed collections</span>
          <span className={styles.summaryValue}>{completedCount}</span>
        </div>
      </section>

      {/* Priority: Upcoming Approved Pickups */}
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3 className={styles.panelTitle}>Upcoming approved pickups</h3>
            <p className={styles.panelSubtitle}>
              Confirmed collections ready for dispatch and arrival verification.
            </p>
          </div>
          <Link to="/ngo/approved" className={styles.panelLink}>
            Manage pickups <ArrowRight size={14} />
          </Link>
        </div>

        {approvedPickups.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No approved pickups scheduled"
            description="Browse available surplus donations to submit a new pickup request."
            actionLabel="Browse available food"
            onAction={() => navigate('/ngo/find-food')}
          />
        ) : (
          <div className={styles.pickupList}>
            {approvedPickups.map((pickup) => (
              <div key={pickup.id} className={styles.pickupRow}>
                <div className={styles.pickupInfo}>
                  <div className={styles.pickupTop}>
                    <span className={styles.pickupTitle}>{pickup.foodName}</span>
                    <StatusBadge status={pickup.status} />
                  </div>
                  <p className={styles.pickupMeta}>
                    {pickup.donorName} ·{' '}
                    <strong>{formatQuantity(pickup.requestedQuantity, pickup.unit)}</strong> ·
                    Collect before {formatTimeOnly(pickup.availableUntil)}
                  </p>
                  <p className={styles.pickupAddr}>
                    <MapPin size={13} />
                    {pickup.pickupAddress}
                  </p>
                </div>
                <Link to="/ngo/approved">
                  <Button size="sm" variant="secondary">
                    Pickup details
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Split: Recently Added Food + Recent Activity */}
      <div className={styles.splitGrid}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Recently added food</h3>
            <Link to="/ngo/find-food" className={styles.panelLink}>
              Directory <ArrowRight size={14} />
            </Link>
          </div>

          {availableFoods.length === 0 ? (
            <EmptyState
              icon={Utensils}
              title="No surplus food listed right now"
              description="Check back shortly as kitchens post end-of-service meals."
            />
          ) : (
            <ul className={styles.foodList}>
              {availableFoods.slice(0, 4).map((item) => (
                <li key={item.id} className={styles.foodRow}>
                  <div className={styles.foodLeft}>
                    <img src={item.image} alt="" className={styles.thumb} />
                    <div>
                      <span className={styles.foodName}>{item.foodName}</span>
                      <span className={styles.foodMeta}>
                        {item.donorName} · {item.locality} ·{' '}
                        {formatQuantity(item.quantity, item.unit)}
                      </span>
                    </div>
                  </div>
                  <Link to={`/ngo/food/${item.id}`}>
                    <Button size="sm" variant="secondary">
                      View
                    </Button>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Recent activity</h3>
          </div>

          {notifications.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Request approvals and nearby listing alerts will appear here."
            />
          ) : (
            <ul className={styles.activityList}>
              {notifications.slice(0, 5).map((item) => (
                <li key={item.id} className={styles.activityItem}>
                  <div className={styles.activityTop}>
                    <span className={styles.activityTitle}>{item.title}</span>
                    <span className={styles.activityTime}>
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                  <p className={styles.activityMsg}>{item.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
