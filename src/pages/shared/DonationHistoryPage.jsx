import { useMemo, useState } from 'react';
import { History, Search } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { fetchDonationHistory } from '../../services/requestService';
import { formatDate, formatQuantity } from '../../utils/formatters';
import styles from './DonationHistoryPage.module.css';

export function DonationHistoryPage() {
  const { user } = useAuth();
  const isDonor = user.role === 'donor';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const { data: records, loading, error, retry } = useAsync(
    () => fetchDonationHistory(user),
    [user.id, user.role]
  );

  const filtered = useMemo(() => {
    let items = [...(records || [])];
    if (statusFilter !== 'all') {
      items = items.filter((item) => item.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.foodName.toLowerCase().includes(q) ||
          item.ngoName.toLowerCase().includes(q) ||
          item.donorName.toLowerCase().includes(q)
      );
    }
    items.sort((a, b) => {
      const diff = new Date(b.date) - new Date(a.date);
      return sortBy === 'oldest' ? -diff : diff;
    });
    return items;
  }, [records, statusFilter, search, sortBy]);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={error} onRetry={retry} />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.heading}>
          {isDonor ? 'Donation history' : 'Collection history'}
        </h2>
        <p className={styles.subtext}>
          {isDonor
            ? 'Completed and closed surplus donations coordinated through your kitchen.'
            : 'Historical record of surplus food collections completed by your NGO.'}
        </p>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="search"
            placeholder={
              isDonor ? 'Search food or NGO name...' : 'Search food or donor name...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
            aria-label="Search donation history"
          />
        </div>

        <div className={styles.controls}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.select}
            aria-label="Filter history by status"
          >
            <option value="all">All statuses</option>
            <option value="Completed">Completed</option>
            <option value="Expired">Expired</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={styles.select}
            aria-label="Sort history"
          >
            <option value="newest">Sort: Newest first</option>
            <option value="oldest">Sort: Oldest first</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No donation history yet"
          description="Completed pickups and closed listings will be recorded here."
        />
      ) : (
        <div className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isDonor ? 'Food donated' : 'Food collected'}</th>
                <th>Quantity</th>
                <th>{isDonor ? 'NGO' : 'Donor'}</th>
                <th>{isDonor ? 'Donation date' : 'Collection date'}</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td data-label={isDonor ? 'Food donated' : 'Food collected'}>
                    <span className={styles.foodName}>{row.foodName}</span>
                    <span className={styles.category}>{row.category}</span>
                  </td>
                  <td data-label="Quantity">{formatQuantity(row.quantity, row.unit)}</td>
                  <td data-label={isDonor ? 'NGO' : 'Donor'}>
                    {isDonor ? row.ngoName : row.donorName}
                  </td>
                  <td data-label={isDonor ? 'Donation date' : 'Collection date'}>
                    {formatDate(row.date)}
                  </td>
                  <td data-label="Status">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
