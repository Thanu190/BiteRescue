import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Clock, Inbox, CheckSquare } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { fetchNgoRequests, updatePickupRequestStatus } from '../../services/requestService';
import { formatDateTime, formatQuantity } from '../../utils/formatters';
import styles from './NgoRequestsPage.module.css';

const TABS = ['All', 'Pending', 'Approved', 'Picked up', 'Completed', 'Closed'];

export function NgoRequestsPage({ approvedOnly = false }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(approvedOnly ? 'Approved' : 'All');
  const [busyId, setBusyId] = useState(null);

  const { data: requests, loading, error, retry } = useAsync(
    () => fetchNgoRequests(user.id),
    [user.id]
  );

  const filtered = useMemo(() => {
    const list = requests || [];
    if (approvedOnly) {
      return list.filter((r) => r.status === 'Approved' || r.status === 'Picked up');
    }
    if (activeTab === 'All') return list;
    if (activeTab === 'Closed') {
      return list.filter((r) => r.status === 'Rejected' || r.status === 'Cancelled');
    }
    return list.filter((r) => r.status === activeTab);
  }, [requests, activeTab, approvedOnly]);

  const handleAction = async (req, nextStatus, label) => {
    setBusyId(req.id);
    try {
      await updatePickupRequestStatus(req.id, nextStatus);
      showToast({
        title: label,
        message: `${req.foodName} status updated to ${nextStatus}.`,
      });
      retry();
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={error} onRetry={retry} />;

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.heading}>
            {approvedOnly ? 'Approved pickups' : 'My pickup requests'}
          </h2>
          <p className={styles.subtext}>
            {approvedOnly
              ? 'Confirmed food donations ready for collection with pickup instructions.'
              : 'Track submitted pickup requests and update collection progress.'}
          </p>
        </div>
        <Link to="/ngo/find-food">
          <Button variant="secondary" size="sm">
            Browse available food
          </Button>
        </Link>
      </div>

      {!approvedOnly && (
        <div className={styles.tabs} role="tablist" aria-label="Filter pickup requests">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={approvedOnly ? CheckSquare : Inbox}
          title={approvedOnly ? 'No approved pickups yet' : 'No pickup requests found'}
          description={
            approvedOnly
              ? 'Once a donor approves your pickup request, full collection details will appear here.'
              : 'Browse available surplus listings to submit your first pickup request.'
          }
          actionLabel="Find available food"
          onAction={() => navigate('/ngo/find-food')}
        />
      ) : (
        <div className={styles.list}>
          {filtered.map((req) => (
            <article key={req.id} className={styles.card}>
              <div className={styles.cardMain}>
                <div className={styles.topMeta}>
                  <StatusBadge status={req.status} />
                  <span className={styles.timeMeta}>
                    Requested {formatDateTime(req.requestedAt)}
                  </span>
                </div>

                <h3 className={styles.foodTitle}>
                  {req.foodName} ·{' '}
                  <span className={styles.qty}>
                    {formatQuantity(req.requestedQuantity, req.unit)}
                  </span>
                </h3>
                <p className={styles.donorLine}>Donor: {req.donorName}</p>

                {(req.status === 'Approved' || req.status === 'Picked up') && (
                  <div className={styles.pickupBox}>
                    <p>
                      <MapPin size={14} />
                      <strong>Pickup address:</strong> {req.pickupAddress}
                    </p>
                    <p>
                      <Clock size={14} />
                      <strong>Collect before:</strong> {formatDateTime(req.availableUntil)}
                    </p>
                    {req.pickupInstructions && (
                      <p className={styles.instructions}>
                        <strong>Instructions:</strong> {req.pickupInstructions}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className={styles.cardActions}>
                <Link to={`/ngo/food/${req.foodId}`}>
                  <Button size="sm" variant="ghost">
                    View listing
                  </Button>
                </Link>

                {req.status === 'Pending' && (
                  <Button
                    size="sm"
                    variant="danger"
                    loading={busyId === req.id}
                    onClick={() => handleAction(req, 'Cancelled', 'Request cancelled')}
                  >
                    Cancel request
                  </Button>
                )}

                {req.status === 'Approved' && (
                  <Button
                    size="sm"
                    variant="primary"
                    loading={busyId === req.id}
                    onClick={() => handleAction(req, 'Picked up', 'Marked as picked up')}
                  >
                    Mark picked up
                  </Button>
                )}

                {req.status === 'Picked up' && (
                  <Button
                    size="sm"
                    variant="primary"
                    loading={busyId === req.id}
                    onClick={() => handleAction(req, 'Completed', 'Collection completed')}
                  >
                    Confirm completed
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
