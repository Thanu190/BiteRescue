import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Clock, Package, Utensils } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAsync } from '../../hooks/useAsync';
import { fetchFoodListings } from '../../services/foodService';
import { FOOD_CATEGORIES } from '../../utils/constants';
import { formatDateTime, formatQuantity, isExpiringSoon } from '../../utils/formatters';
import styles from './FindFoodPage.module.css';

export function FindFoodPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [locality, setLocality] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const { data: listings, loading, error, retry } = useAsync(
    () => fetchFoodListings({}),
    []
  );

  const localities = useMemo(() => {
    const set = new Set((listings || []).map((l) => l.locality).filter(Boolean));
    return Array.from(set).sort();
  }, [listings]);

  const filtered = useMemo(() => {
    let items = [...(listings || [])].filter(
      (i) => i.status === 'Available' || i.status === 'Requested' || i.status === 'Expired'
    );

    if (availability === 'open') {
      items = items.filter((i) => i.status === 'Available' || i.status === 'Requested');
    } else if (availability === 'expiring') {
      items = items.filter(
        (i) =>
          (i.status === 'Available' || i.status === 'Requested') &&
          isExpiringSoon(i.expiryDeadline, 5)
      );
    }

    if (category !== 'all') {
      items = items.filter((i) => i.category === category);
    }

    if (locality !== 'all') {
      items = items.filter((i) => i.locality === locality);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (i) =>
          i.foodName.toLowerCase().includes(q) ||
          i.donorName.toLowerCase().includes(q) ||
          i.locality.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'expiry') {
      items.sort((a, b) => new Date(a.expiryDeadline) - new Date(b.expiryDeadline));
    } else if (sortBy === 'quantity') {
      items.sort((a, b) => b.quantity - a.quantity);
    } else {
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return items;
  }, [listings, availability, category, locality, search, sortBy]);

  if (loading) return <LoadingSkeleton rows={4} type="cards" />;
  if (error) return <ErrorState message={error} onRetry={retry} />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Available surplus food directory</h2>
          <p className={styles.subtext}>
            Browse verified surplus food donations, inspect handling details and schedule pickups.
          </p>
        </div>
        <span className={styles.resultCount}>
          {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
        </span>
      </div>

      {/* Directory Filters */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="search"
            placeholder="Search food, donor or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
            aria-label="Search available food"
          />
        </div>

        <div className={styles.selectGroup}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={styles.select}
            aria-label="Filter by food category"
          >
            <option value="all">All categories</option>
            {FOOD_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className={styles.select}
            aria-label="Filter by availability"
          >
            <option value="all">All statuses</option>
            <option value="open">Open for pickup</option>
            <option value="expiring">Expiring within 5h</option>
          </select>

          <select
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className={styles.select}
            aria-label="Filter by location"
          >
            <option value="all">All locations</option>
            {localities.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={styles.select}
            aria-label="Sort listings"
          >
            <option value="newest">Sort: Newest</option>
            <option value="expiry">Sort: Earliest deadline</option>
            <option value="quantity">Sort: Highest quantity</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No matching food donations"
          description="Try widening your locality or category filters to view more listings."
          actionLabel="Reset filters"
          onAction={() => {
            setSearch('');
            setCategory('all');
            setAvailability('all');
            setLocality('all');
          }}
        />
      ) : (
        <div className={styles.directoryList}>
          {filtered.map((item) => (
            <article key={item.id} className={styles.directoryItem}>
              <div className={styles.mediaCol}>
                <img
                  src={item.image}
                  alt={item.foodName}
                  className={styles.itemImage}
                />
              </div>

              <div className={styles.contentCol}>
                <div className={styles.itemTop}>
                  <div className={styles.tagGroup}>
                    <span className={styles.categoryTag}>{item.category}</span>
                    {item.dietaryType && (
                      <span className={styles.dietTag}>{item.dietaryType}</span>
                    )}
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <h3 className={styles.foodTitle}>{item.foodName}</h3>
                <p className={styles.donorLine}>
                  Provided by <strong>{item.donorName}</strong> ({item.donorType})
                </p>

                <div className={styles.metaGrid}>
                  <span>
                    <Package size={14} />
                    Quantity: <strong>{formatQuantity(item.quantity, item.unit)}</strong>
                  </span>
                  <span>
                    <MapPin size={14} />
                    {item.locality}
                  </span>
                  <span>
                    <Clock size={14} />
                    Until {formatDateTime(item.availableUntil)}
                  </span>
                </div>
              </div>

              <div className={styles.actionCol}>
                <Link to={`/ngo/food/${item.id}`}>
                  <Button variant={item.status === 'Expired' ? 'secondary' : 'primary'}>
                    View details
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
