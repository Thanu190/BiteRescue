import { useMemo, useState } from 'react';
import { Inbox, Phone, MapPin, Building2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { fetchDonorRequests, updatePickupRequestStatus } from '../../services/requestService';
import { formatDateTime, formatQuantity, formatRelativeTime } from '../../utils/formatters';
import styles from './DonorRequestsPage.module.css';

const TABS = ['All', 'Pending', 'Approved', 'Completed', 'Closed'];

export function DonorRequestsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('All');
  const [selectedReq, setSelectedReq] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const { data: requests, loading, error, retry } = useAsync(
    () => fetchDonorRequests(user.id),
    [user.id]
  );

  const filtered = useMemo(() => {
    const list = requests || [];
    if (activeTab === 'All') return list;
    if (activeTab === 'Closed') {
      return list.filter((r) => r.status === 'Rejected' || r.status === 'Cancelled');
    }
    return list.filter((r) => r.status === activeTab);
  }, [requests, activeTab]);

  const handleStatusChange = async (req, nextStatus) => {
    setBusyId(req.id);
    try {
      await updatePickupRequestStatus(req.id, nextStatus);
      showToast({
        title: `Request ${nextStatus.toLowerCase()}`,
        message: `${req.ngoName} — ${req.foodName} marked as ${nextStatus}.`,
      });
      setSelectedReq(null);
      retry();
    } catch (err) {
      showToast({ title: 'Action failed', message: err.message, type: 'error' });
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
          <h2 className={styles.heading}>Pickup requests</h2>
          <p className={styles.subtext}>
            Review NGO collection requests, verify organization details and coordinate handoffs.
          </p>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Filter requests by status">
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

      {filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No pickup requests in this view"
          description="Requests submitted by NGOs for your surplus listings will appear here."
        />
      ) : (
        <div className={styles.list}>
          {filtered.map((req) => (
            <article key={req.id} className={styles.card}>
              <div className={styles.cardMain}>
                <div className={styles.topMeta}>
                  <StatusBadge status={req.status} />
                  <span className={styles.timestamp}>
                    Requested {formatRelativeTime(req.requestedAt)}
                  </span>
                </div>

                <h3 className={styles.foodTitle}>
                  {req.foodName} ·{' '}
                  <span className={styles.qty}>
                    {formatQuantity(req.requestedQuantity, req.unit)}
                  </span>
                </h3>

                <div className={styles.ngoRow}>
                  <span>
                    <Building2 size={14} />
                    <strong>{req.ngoName}</strong>
                  </span>
                  <span>
                    <Phone size={14} />
                    {req.contactPerson} ({req.contactPhone})
                  </span>
                  {req.ngoServiceArea && (
                    <span>
                      <MapPin size={14} />
                      {req.ngoServiceArea}
                    </span>
                  )}
                </div>

                {req.pickupNotes && (
                  <p className={styles.notes}>“{req.pickupNotes}”</p>
                )}
              </div>

              <div className={styles.cardActions}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedReq(req)}
                >
                  Details
                </Button>

                {req.status === 'Pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="primary"
                      loading={busyId === req.id}
                      onClick={() => handleStatusChange(req, 'Approved')}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busyId === req.id}
                      onClick={() => handleStatusChange(req, 'Rejected')}
                    >
                      Reject
                    </Button>
                  </>
                )}

                {req.status === 'Approved' && (
                  <Button
                    size="sm"
                    variant="primary"
                    loading={busyId === req.id}
                    onClick={() => handleStatusChange(req, 'Completed')}
                  >
                    Mark completed
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedReq)}
        onClose={() => setSelectedReq(null)}
        title="Pickup request details"
        subtitle={selectedReq?.ngoName}
        footer={
          <Button variant="secondary" onClick={() => setSelectedReq(null)}>
            Close
          </Button>
        }
      >
        {selectedReq && (
          <dl className={styles.detailList}>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={selectedReq.status} />
              </dd>
            </div>
            <div>
              <dt>Food listing</dt>
              <dd>
                {selectedReq.foodName} ({formatQuantity(selectedReq.requestedQuantity, selectedReq.unit)})
              </dd>
            </div>
            <div>
              <dt>NGO organization</dt>
              <dd>{selectedReq.ngoName}</dd>
            </div>
            <div>
              <dt>Registration ID</dt>
              <dd>{selectedReq.ngoRegistration || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Coordinator contact</dt>
              <dd>
                {selectedReq.contactPerson} · {selectedReq.contactPhone}
              </dd>
            </div>
            <div>
              <dt>Requested at</dt>
              <dd>{formatDateTime(selectedReq.requestedAt)}</dd>
            </div>
            <div>
              <dt>Pickup notes</dt>
              <dd>{selectedReq.pickupNotes || 'None'}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
