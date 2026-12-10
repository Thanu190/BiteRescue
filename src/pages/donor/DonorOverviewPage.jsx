import { Link, useNavigate } from 'react-router-dom';
import { Plus, Inbox, Utensils, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { fetchDonorDashboardData } from '../../services/dashboardService';
import { formatQuantity, formatRelativeTime, formatTimeOnly, isExpiringSoon } from '../../utils/formatters';
import styles from './DonorOverviewPage.module.css';

export function DonorOverviewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, loading, error, retry } = useAsync(
    () => fetchDonorDashboardData(user),
    [user]
  );

  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={retry} />;
  }

  const {
    summary,
    activeListings,
    pendingRequests,
    recentActivity: notifications,
  } = data;
  const completedCount = summary.completedDonationsCount;
  const expiringSoonCount = summary.expiringSoonCount;

  return (
    <div className={styles.page}>
      {/* Workspace Header + Quick Actions */}
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.greeting}>{user.organizationName}</h2>
          <p className={styles.subtext}>
            Coordinate surplus listings, review NGO requests and track scheduled collections.
          </p>
        </div>

        <div className={styles.quickActions}>
          <Link to="/donor/add-food">
            <Button variant="primary">
              <Plus size={16} />
              Add food donation
            </Button>
          </Link>
          <Link to="/donor/requests">
            <Button variant="secondary">
              View pickup requests
              {pendingRequests.length > 0 && (
                <span className={styles.countPill}>{pendingRequests.length}</span>
              )}
            </Button>
          </Link>
          <Link to="/donor/listings">
            <Button variant="ghost">View active listings</Button>
          </Link>
        </div>
      </div>

      {/* Restrained Summary Strip */}
      <section className={styles.summaryStrip} aria-label="Donation summary">
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Active food listings</span>
          <span className={styles.summaryValue}>{activeListings.length}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Pending pickup requests</span>
          <span className={styles.summaryValue}>{pendingRequests.length}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Completed donations</span>
          <span className={styles.summaryValue}>{completedCount}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Expiring soon</span>
          <span className={`${styles.summaryValue} ${expiringSoonCount > 0 ? styles.amberText : ''}`}>
            {expiringSoonCount}
          </span>
        </div>
      </section>

      {/* Main Split: Pending Requests + Recent Activity */}
      <div className={styles.mainGrid}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Incoming pickup requests</h3>
            <Link to="/donor/requests" className={styles.panelLink}>
              Manage all <ArrowRight size={14} />
            </Link>
          </div>

          {pendingRequests.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No pending pickup requests"
              description="New requests from verified NGOs will appear here for your approval."
            />
          ) : (
            <ul className={styles.list}>
              {pendingRequests.slice(0, 4).map((req) => (
                <li key={req.id} className={styles.listRow}>
                  <div className={styles.rowMain}>
                    <div className={styles.rowTop}>
                      <span className={styles.rowTitle}>{req.ngoName}</span>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className={styles.rowMeta}>
                      Requested {formatQuantity(req.requestedQuantity, req.unit)} of{' '}
                      <strong>{req.foodName}</strong> · {formatRelativeTime(req.requestedAt)}
                    </p>
                  </div>
                  <Link to="/donor/requests">
                    <Button size="sm" variant="secondary">
                      Review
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
              description="Listing updates, approvals and completed pickups will show up here."
            />
          ) : (
            <ol className={styles.timeline}>
              {notifications.slice(0, 5).map((event) => {
                const Icon =
                  event.type === 'pickup_completed'
                    ? CheckCircle2
                    : event.type === 'expiring_soon'
                    ? Clock
                    : Utensils;
                return (
                  <li key={event.id} className={styles.timelineItem}>
                    <span className={styles.timelineIcon}>
                      <Icon size={14} />
                    </span>
                    <div className={styles.timelineBody}>
                      <div className={styles.timelineTop}>
                        <span className={styles.timelineTitle}>{event.title}</span>
                        <span className={styles.timelineTime}>
                          {formatRelativeTime(event.createdAt)}
                        </span>
                      </div>
                      <p className={styles.timelineDesc}>{event.message}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>

      {/* Active Listings Snapshot */}
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h3 className={styles.panelTitle}>Active surplus listings</h3>
          <Link to="/donor/listings" className={styles.panelLink}>
            View all listings <ArrowRight size={14} />
          </Link>
        </div>

        {activeListings.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="No active food listings"
            description="Publish surplus food details so nearby NGOs can schedule a collection."
            actionLabel="Add food donation"
            onAction={() => navigate('/donor/add-food')}
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Food item</th>
                  <th>Quantity</th>
                  <th>Available until</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeListings.slice(0, 4).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className={styles.foodTitle}>{item.foodName}</span>
                      <span className={styles.foodCat}>{item.category}</span>
                    </td>
                    <td>{formatQuantity(item.quantity, item.unit)}</td>
                    <td>
                      {formatTimeOnly(item.availableUntil)}
                      {isExpiringSoon(item.expiryDeadline, 4) && (
                        <span className={styles.expiringTag}>Expiring soon</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
