import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Input, Textarea } from '../../components/common/FormFields';
import { ErrorState, LoadingSkeleton } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useAsync } from '../../hooks/useAsync';
import { fetchFoodListingById } from '../../services/foodService';
import { createPickupRequest } from '../../services/requestService';
import { formatDateTime, formatQuantity } from '../../utils/formatters';
import { validatePickupRequestForm } from '../../utils/validators';
import styles from './FoodDetailPage.module.css';

export function FoodDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const { data: food, loading, error, retry } = useAsync(
    () => fetchFoodListingById(id),
    [id]
  );

  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestedQuantity, setRequestedQuantity] = useState('');
  const [contactPerson, setContactPerson] = useState(user?.contactPerson || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [pickupNotes, setPickupNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  if (loading) return <LoadingSkeleton rows={5} />;
  if (error || !food) return <ErrorState message={error} onRetry={retry} />;

  const isExpiredOrClosed =
    food.status === 'Expired' || food.status === 'Completed' || food.status === 'Unavailable';

  const handleOpenForm = () => {
    setRequestedQuantity(String(food.quantity));
    setShowRequestForm(true);
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    const validation = validatePickupRequestForm(
      { requestedQuantity, contactPerson, contactPhone },
      food.quantity
    );
    setFormErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const created = await createPickupRequest(
        food.id,
        { requestedQuantity, contactPerson, contactPhone, pickupNotes },
        user
      );
      setSubmittedRequest(created);
      showToast({
        title: 'Pickup request submitted',
        message: `Your request for ${food.foodName} has been sent to ${food.donorName}.`,
      });
    } catch (err) {
      showToast({
        title: 'Unable to submit request',
        message: err.message,
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to="/ngo/find-food" className={styles.backLink}>
          <ArrowLeft size={16} />
          Back to Find food
        </Link>
      </div>

      <div className={styles.layout}>
        {/* Main Detail Column */}
        <div className={styles.mainCol}>
          <div className={styles.heroCard}>
            <img src={food.image} alt={food.foodName} className={styles.heroImg} />
            <div className={styles.heroBody}>
              <div className={styles.tagRow}>
                <span className={styles.category}>{food.category}</span>
                <StatusBadge status={food.status} />
              </div>

              <h2 className={styles.title}>{food.foodName}</h2>
              <p className={styles.description}>{food.description}</p>

              <div className={styles.keyFacts}>
                <div>
                  <span className={styles.factLabel}>Quantity available</span>
                  <span className={styles.factValue}>
                    {formatQuantity(food.quantity, food.unit)}
                  </span>
                </div>
                <div>
                  <span className={styles.factLabel}>Dietary type</span>
                  <span className={styles.factValue}>{food.dietaryType || 'Standard'}</span>
                </div>
                <div>
                  <span className={styles.factLabel}>Locality</span>
                  <span className={styles.factValue}>{food.locality}</span>
                </div>
              </div>
            </div>
          </div>

          <section className={styles.detailPanel}>
            <h3 className={styles.panelTitle}>Pickup &amp; collection schedule</h3>
            <dl className={styles.dl}>
              <div>
                <dt>
                  <MapPin size={14} /> Pickup address
                </dt>
                <dd>{food.pickupAddress}</dd>
              </div>
              <div>
                <dt>
                  <Clock size={14} /> Availability window
                </dt>
                <dd>
                  {formatDateTime(food.availableFrom)} to {formatDateTime(food.availableUntil)}
                </dd>
              </div>
              <div>
                <dt>Collection / expiry deadline</dt>
                <dd>{formatDateTime(food.expiryDeadline)}</dd>
              </div>
              <div>
                <dt>Pickup instructions</dt>
                <dd>{food.pickupInstructions}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.detailPanel}>
            <h3 className={styles.panelTitle}>
              <ShieldAlert size={16} /> Food safety &amp; allergen information
            </h3>
            <dl className={styles.dl}>
              <div>
                <dt>Allergens</dt>
                <dd>{food.allergens || 'None specified'}</dd>
              </div>
              <div>
                <dt>Storage instructions</dt>
                <dd>{food.storageInstructions}</dd>
              </div>
              <div>
                <dt>Donor safety notes</dt>
                <dd>{food.safetyNotes}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Right Column: Donor Summary + Pickup Request Workflow */}
        <aside className={styles.sideCol}>
          <div className={styles.sideCard}>
            <span className={styles.sideTag}>Donor organization</span>
            <h3 className={styles.donorName}>{food.donorName}</h3>
            <div className={styles.donorMeta}>
              <span>
                <Building2 size={14} />
                {food.donorType}
              </span>
              <span>
                <Phone size={14} />
                {food.donorPhone}
              </span>
            </div>

            <div className={styles.divider} />

            {submittedRequest ? (
              <div className={styles.confirmationBox}>
                <CheckCircle2 size={22} className={styles.confirmIcon} />
                <h4 className={styles.confirmTitle}>Pickup request sent</h4>
                <p className={styles.confirmDesc}>
                  Requested{' '}
                  <strong>
                    {formatQuantity(submittedRequest.requestedQuantity, submittedRequest.unit)}
                  </strong>
                  . {food.donorName} will review and confirm shortly.
                </p>
                <div className={styles.confirmActions}>
                  <Button fullWidth onClick={() => navigate('/ngo/requests')}>
                    Track my requests
                  </Button>
                </div>
              </div>
            ) : isExpiredOrClosed ? (
              <div className={styles.closedNotice}>
                This listing is marked <strong>{food.status}</strong> and is no longer accepting
                pickup requests.
              </div>
            ) : !showRequestForm ? (
              <div className={styles.ctaBox}>
                <p className={styles.ctaNote}>
                  Confirm your team can collect before{' '}
                  <strong>{formatDateTime(food.availableUntil)}</strong>.
                </p>
                <Button fullWidth size="lg" onClick={handleOpenForm}>
                  Request pickup
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className={styles.reqForm} noValidate>
                <h4 className={styles.reqFormTitle}>Confirm pickup details</h4>

                <Input
                  label={`Requested quantity (${food.unit})`}
                  type="number"
                  min="1"
                  max={food.quantity}
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(e.target.value)}
                  error={formErrors.requestedQuantity}
                  required
                />

                <Input
                  label="Coordinator name"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  error={formErrors.contactPerson}
                  required
                />

                <Input
                  label="Coordinator phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  error={formErrors.contactPhone}
                  required
                />

                <Textarea
                  label="Pickup notes"
                  placeholder="Vehicle type, estimated arrival time, or container notes..."
                  rows={3}
                  value={pickupNotes}
                  onChange={(e) => setPickupNotes(e.target.value)}
                />

                <div className={styles.formButtons}>
                  <Button type="submit" fullWidth loading={submitting}>
                    Submit pickup request
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    fullWidth
                    onClick={() => setShowRequestForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
