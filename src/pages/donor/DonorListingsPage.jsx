import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2, Ban, Utensils } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import {
  deleteFoodListing,
  fetchFoodListings,
  updateFoodListing,
} from '../../services/foodService';
import { fetchDonorRequests } from '../../services/requestService';
import { FOOD_CATEGORIES } from '../../utils/constants';
import { formatDateTime, formatQuantity } from '../../utils/formatters';
import styles from './DonorListingsPage.module.css';

const STATUS_OPTIONS = ['all', 'Available', 'Requested', 'Approved', 'Completed', 'Expired', 'Draft', 'Unavailable'];

export function DonorListingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewingItem, setViewingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const { data, loading, error, retry } = useAsync(async () => {
    const [listings, requests] = await Promise.all([
      fetchFoodListings({ donorId: user.id }),
      fetchDonorRequests(user.id),
    ]);
    return { listings, requests };
  }, [user.id]);

  const requestCounts = useMemo(() => {
    const map = {};
    (data?.requests || []).forEach((r) => {
      if (r.status === 'Pending' || r.status === 'Approved') {
        map[r.foodId] = (map[r.foodId] || 0) + 1;
      }
    });
    return map;
  }, [data?.requests]);

  const filtered = useMemo(() => {
    let items = [...(data?.listings || [])];
    if (statusFilter !== 'all') {
      items = items.filter((i) => i.status === statusFilter);
    }
    if (categoryFilter !== 'all') {
      items = items.filter((i) => i.category === categoryFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (i) =>
          i.foodName.toLowerCase().includes(q) ||
          i.locality.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'expiry') {
      items.sort((a, b) => new Date(a.expiryDeadline) - new Date(b.expiryDeadline));
    } else {
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return items;
  }, [data?.listings, statusFilter, categoryFilter, search, sortBy]);

  const handleMarkUnavailable = async (item) => {
    setBusyId(item.id);
    try {
      await updateFoodListing(item.id, { status: 'Unavailable' });
      showToast({
        title: 'Listing marked unavailable',
        message: `${item.foodName} is no longer open for pickup requests.`,
        type: 'info',
      });
      retry();
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setBusyId(deletingItem.id);
    try {
      await deleteFoodListing(deletingItem.id);
      showToast({
        title: 'Listing deleted',
        message: `${deletingItem.foodName} has been removed.`,
      });
      setDeletingItem(null);
      retry();
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSkeleton rows={5} />;
  if (error) return <ErrorState message={error} onRetry={retry} />;

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.heading}>Food donation listings</h2>
          <p className={styles.subtext}>
            Manage active surplus listings, review pickup demand and update availability.
          </p>
        </div>
        <Link to="/donor/add-food">
          <Button variant="primary">
            <Plus size={16} />
            Add food donation
          </Button>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="search"
            placeholder="Search by food name or locality..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
            aria-label="Search food listings"
          />
        </div>

        <div className={styles.filterControls}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st === 'all' ? 'All statuses' : st}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={styles.filterSelect}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {FOOD_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={styles.filterSelect}
            aria-label="Sort listings"
          >
            <option value="newest">Sort: Newest first</option>
            <option value="expiry">Sort: Earliest expiry</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No food listings found"
          description={
            data?.listings?.length === 0
              ? 'You have not created any food listings yet.'
              : 'No listings match your current search or filter criteria.'
          }
          actionLabel={data?.listings?.length === 0 ? 'Add food donation' : 'Clear filters'}
          onAction={() => {
            if (data?.listings?.length === 0) {
              navigate('/donor/add-food');
            } else {
              setSearch('');
              setStatusFilter('all');
              setCategoryFilter('all');
            }
          }}
        />
      ) : (
        <div className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Food name</th>
                <th>Quantity</th>
                <th>Available until</th>
                <th>Pickup requests</th>
                <th>Status</th>
                <th className={styles.actionsHead}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const reqCount = requestCounts[item.id] || 0;
                const canModify = item.status !== 'Completed' && item.status !== 'Expired';
                return (
                  <tr key={item.id}>
                    <td data-label="Food name">
                      <div className={styles.itemIdentity}>
                        {item.image && (
                          <img src={item.image} alt="" className={styles.thumb} />
                        )}
                        <div>
                          <span className={styles.itemName}>{item.foodName}</span>
                          <span className={styles.itemMeta}>
                            {item.category} · {item.locality}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Quantity">{formatQuantity(item.quantity, item.unit)}</td>
                    <td data-label="Available until">{formatDateTime(item.availableUntil)}</td>
                    <td data-label="Pickup requests">
                      {reqCount > 0 ? (
                        <Link to="/donor/requests" className={styles.reqLink}>
                          {reqCount} active
                        </Link>
                      ) : (
                        <span className={styles.muted}>None</span>
                      )}
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={item.status} />
                    </td>
                    <td data-label="Actions" className={styles.actionsCell}>
                      <div className={styles.actionGroup}>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          onClick={() => setViewingItem(item)}
                          title="View details"
                          aria-label={`View ${item.foodName}`}
                        >
                          <Eye size={15} />
                        </button>
                        {canModify && (
                          <button
                            type="button"
                            className={styles.iconBtn}
                            onClick={() => navigate(`/donor/edit-food/${item.id}`)}
                            title="Edit listing"
                            aria-label={`Edit ${item.foodName}`}
                          >
                            <Pencil size={15} />
                          </button>
                        )}
                        {(item.status === 'Available' || item.status === 'Requested') && (
                          <button
                            type="button"
                            className={styles.iconBtn}
                            disabled={busyId === item.id}
                            onClick={() => handleMarkUnavailable(item)}
                            title="Mark unavailable"
                            aria-label={`Mark ${item.foodName} unavailable`}
                          >
                            <Ban size={15} />
                          </button>
                        )}
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.deleteIconBtn}`}
                          onClick={() => setDeletingItem(item)}
                          title="Delete listing"
                          aria-label={`Delete ${item.foodName}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View Listing Modal */}
      <Modal
        isOpen={Boolean(viewingItem)}
        onClose={() => setViewingItem(null)}
        title={viewingItem?.foodName}
        subtitle={`${viewingItem?.category} · ${viewingItem?.dietaryType || 'Standard'}`}
        footer={
          <Button variant="secondary" onClick={() => setViewingItem(null)}>
            Close
          </Button>
        }
      >
        {viewingItem && (
          <div className={styles.modalDetail}>
            {viewingItem.image && (
              <img src={viewingItem.image} alt={viewingItem.foodName} className={styles.modalImg} />
            )}
            <div className={styles.detailRow}>
              <StatusBadge status={viewingItem.status} />
              <span>{formatQuantity(viewingItem.quantity, viewingItem.unit)}</span>
            </div>
            <p className={styles.modalDesc}>{viewingItem.description}</p>
            <dl className={styles.detailList}>
              <div>
                <dt>Pickup address</dt>
                <dd>{viewingItem.pickupAddress}</dd>
              </div>
              <div>
                <dt>Pickup instructions</dt>
                <dd>{viewingItem.pickupInstructions}</dd>
              </div>
              <div>
                <dt>Available window</dt>
                <dd>
                  {formatDateTime(viewingItem.availableFrom)} — {formatDateTime(viewingItem.availableUntil)}
                </dd>
              </div>
              <div>
                <dt>Collection deadline</dt>
                <dd>{formatDateTime(viewingItem.expiryDeadline)}</dd>
              </div>
              <div>
                <dt>Allergens</dt>
                <dd>{viewingItem.allergens || 'None specified'}</dd>
              </div>
              <div>
                <dt>Storage &amp; safety</dt>
                <dd>{viewingItem.storageInstructions}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Delete food listing"
        subtitle="This action removes the listing from your workspace."
        maxWidth={420}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={busyId === deletingItem?.id}
              onClick={handleConfirmDelete}
            >
              Delete listing
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-charcoal-muted)' }}>
          Are you sure you want to delete <strong>{deletingItem?.foodName}</strong>? Any pending
          coordination for this listing will be closed.
        </p>
      </Modal>
    </div>
  );
}
