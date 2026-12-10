import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { LoadingSkeleton, ErrorState } from '../../components/common/StateFeedback';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { createFoodListing, fetchFoodListingById, updateFoodListing } from '../../services/foodService';
import { FOOD_CATEGORIES, QUANTITY_UNITS } from '../../utils/constants';
import { toDatetimeLocalValue } from '../../utils/formatters';
import { validateFoodListingForm } from '../../utils/validators';
import styles from './AddFoodPage.module.css';

function getDefaultTimes() {
  const now = new Date();
  const inFourHours = new Date(now.getTime() + 4 * 3600 * 1000);
  const inSixHours = new Date(now.getTime() + 6 * 3600 * 1000);
  return {
    preparedAt: toDatetimeLocalValue(now.toISOString()),
    availableFrom: toDatetimeLocalValue(now.toISOString()),
    availableUntil: toDatetimeLocalValue(inFourHours.toISOString()),
    expiryDeadline: toDatetimeLocalValue(inSixHours.toISOString()),
  };
}

export function AddFoodPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const defaults = getDefaultTimes();

  const [form, setForm] = useState({
    foodName: '',
    category: 'Cooked meals',
    description: '',
    quantity: '',
    unit: 'Meals',
    preparedAt: defaults.preparedAt,
    pickupAddress: user?.address || '',
    locality: user?.locality || '',
    pickupInstructions: '',
    availableFrom: defaults.availableFrom,
    availableUntil: defaults.availableUntil,
    expiryDeadline: defaults.expiryDeadline,
    dietaryType: 'Vegetarian',
    allergens: '',
    storageInstructions: '',
    safetyNotes: '',
    imagePreview: '',
    imageFile: null,
  });

  const [errors, setErrors] = useState({});
  const [loadingExisting, setLoadingExisting] = useState(isEditing);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    setLoadingExisting(true);
    fetchFoodListingById(id)
      .then((item) => {
        if (!active) return;
        setForm({
          foodName: item.foodName || '',
          category: item.category || 'Cooked meals',
          description: item.description || '',
          quantity: String(item.quantity || ''),
          unit: item.unit || 'Meals',
          preparedAt: toDatetimeLocalValue(item.preparedAt),
          pickupAddress: item.pickupAddress || '',
          locality: item.locality || '',
          pickupInstructions: item.pickupInstructions || '',
          availableFrom: toDatetimeLocalValue(item.availableFrom),
          availableUntil: toDatetimeLocalValue(item.availableUntil),
          expiryDeadline: toDatetimeLocalValue(item.expiryDeadline),
          dietaryType: item.dietaryType || 'Vegetarian',
          allergens: item.allergens || '',
          storageInstructions: item.storageInstructions || '',
          safetyNotes: item.safetyNotes || '',
          imagePreview: item.image || '',
        });
      })
      .catch((err) => {
        if (active) setLoadError(err.message || 'Unable to load listing.');
      })
      .finally(() => {
        if (active) setLoadingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image must be smaller than 4 MB.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imagePreview: reader.result, imageFile: file }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (isDraft) => {
    if (!isDraft) {
      const validation = validateFoodListingForm(form);
      setErrors(validation);
      if (Object.keys(validation).length > 0) {
        showToast({
          title: 'Check required fields',
          message: 'Please complete the highlighted fields before publishing.',
          type: 'error',
        });
        return;
      }
    } else if (!form.foodName.trim()) {
      setErrors({ foodName: 'Provide at least a food name to save a draft.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        preparedAt: form.preparedAt ? new Date(form.preparedAt).toISOString() : new Date().toISOString(),
        availableFrom: form.availableFrom ? new Date(form.availableFrom).toISOString() : new Date().toISOString(),
        availableUntil: form.availableUntil ? new Date(form.availableUntil).toISOString() : new Date().toISOString(),
        expiryDeadline: form.expiryDeadline ? new Date(form.expiryDeadline).toISOString() : new Date().toISOString(),
        isDraft,
      };

      if (isEditing) {
        await updateFoodListing(id, {
          ...payload,
          image: form.imagePreview || undefined,
          status: isDraft ? 'Draft' : 'Available',
        });
        showToast({
          title: isDraft ? 'Draft saved' : 'Listing updated',
          message: `${form.foodName} has been updated.`,
        });
      } else {
        await createFoodListing(payload, user);
        showToast({
          title: isDraft ? 'Draft saved' : 'Listing published',
          message: isDraft
            ? 'You can publish this draft later from My food listings.'
            : `${form.foodName} is now visible to local NGOs.`,
        });
      }
      navigate('/donor/listings');
    } catch (err) {
      showToast({
        title: 'Save failed',
        message: err.message || 'Unable to save food listing.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingExisting) return <LoadingSkeleton rows={5} />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => navigate('/donor/listings')} />;

  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => navigate('/donor/listings')}
        >
          <ArrowLeft size={16} />
          Back to listings
        </button>
      </div>

      <form
        className={styles.formLayout}
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(false);
        }}
        noValidate
      >
        <div className={styles.mainColumn}>
          {/* Section 1: Food Information */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Food information</h2>
              <p className={styles.sectionDesc}>
                Provide clear details so NGOs can plan transport and safe distribution.
              </p>
            </div>

            <div className={styles.fieldGrid}>
              <Input
                label="Food name"
                placeholder="e.g., Vegetable rice, Fresh bread, Packed lunch meals"
                value={form.foodName}
                onChange={(e) => updateField('foodName', e.target.value)}
                error={errors.foodName}
                required
              />

              <div className={styles.twoCol}>
                <Select
                  label="Food category"
                  options={FOOD_CATEGORIES}
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  error={errors.category}
                  required
                />
                <Input
                  label="Preparation or packed time"
                  type="datetime-local"
                  value={form.preparedAt}
                  onChange={(e) => updateField('preparedAt', e.target.value)}
                />
              </div>

              <div className={styles.twoCol}>
                <Input
                  label="Quantity"
                  type="number"
                  min="1"
                  placeholder="e.g., 25"
                  value={form.quantity}
                  onChange={(e) => updateField('quantity', e.target.value)}
                  error={errors.quantity}
                  required
                />
                <Select
                  label="Quantity unit"
                  options={QUANTITY_UNITS}
                  value={form.unit}
                  onChange={(e) => updateField('unit', e.target.value)}
                  error={errors.unit}
                  required
                />
              </div>

              <Textarea
                label="Description"
                placeholder="Describe dish contents, packaging format (e.g., sealed boxes, steel trays) and serving context."
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                error={errors.description}
                required
              />
            </div>
          </section>

          {/* Section 2: Pickup Information */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Pickup information</h2>
              <p className={styles.sectionDesc}>
                Specify where the NGO coordinator should report upon arrival.
              </p>
            </div>

            <div className={styles.fieldGrid}>
              <Input
                label="Pickup address"
                placeholder="Street address, building or gate reference"
                value={form.pickupAddress}
                onChange={(e) => updateField('pickupAddress', e.target.value)}
                error={errors.pickupAddress}
                required
              />
              <Input
                label="Area or locality"
                placeholder="e.g., Indiranagar, Koramangala, Jayanagar"
                value={form.locality}
                onChange={(e) => updateField('locality', e.target.value)}
                error={errors.locality}
                helperText="Used by NGOs when filtering donations near their service zone."
                required
              />
              <Textarea
                label="Pickup instructions"
                placeholder="e.g., Use rear service gate, bring clean transfer containers, or call 10 minutes ahead."
                value={form.pickupInstructions}
                onChange={(e) => updateField('pickupInstructions', e.target.value)}
              />
            </div>
          </section>

          {/* Section 3: Availability Window */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Availability &amp; collection window</h2>
              <p className={styles.sectionDesc}>
                Listings stop accepting requests automatically once the collection deadline passes.
              </p>
            </div>

            <div className={styles.threeCol}>
              <Input
                label="Available from"
                type="datetime-local"
                value={form.availableFrom}
                onChange={(e) => updateField('availableFrom', e.target.value)}
                error={errors.availableFrom}
                required
              />
              <Input
                label="Available until"
                type="datetime-local"
                value={form.availableUntil}
                onChange={(e) => updateField('availableUntil', e.target.value)}
                error={errors.availableUntil}
                required
              />
              <Input
                label="Expiry / collection deadline"
                type="datetime-local"
                value={form.expiryDeadline}
                onChange={(e) => updateField('expiryDeadline', e.target.value)}
                error={errors.expiryDeadline}
                required
              />
            </div>
          </section>

          {/* Section 4: Safety & Additional Information */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Food safety &amp; dietary notes</h2>
              <p className={styles.sectionDesc}>
                Accurate allergen and storage information keeps recipients safe.
              </p>
            </div>

            <div className={styles.fieldGrid}>
              <div className={styles.twoCol}>
                <Select
                  label="Dietary classification"
                  options={['Vegetarian', 'Vegan', 'Non-vegetarian', 'Mixed']}
                  value={form.dietaryType}
                  onChange={(e) => updateField('dietaryType', e.target.value)}
                />
                <Input
                  label="Allergen information"
                  placeholder="e.g., Contains dairy, wheat, nuts (or None)"
                  value={form.allergens}
                  onChange={(e) => updateField('allergens', e.target.value)}
                />
              </div>
              <Input
                label="Storage instructions"
                placeholder="e.g., Keep insulated above 60°C or refrigerate within 2 hours"
                value={form.storageInstructions}
                onChange={(e) => updateField('storageInstructions', e.target.value)}
              />
              <Textarea
                label="Food safety notes"
                placeholder="Note freshness checks, untouched service status, or container requirements."
                rows={2}
                value={form.safetyNotes}
                onChange={(e) => updateField('safetyNotes', e.target.value)}
              />
            </div>
          </section>
        </div>

        {/* Right Column: Image Upload + Actions */}
        <aside className={styles.sideColumn}>
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}>Food photograph</h3>
            <p className={styles.sideDesc}>
              Optional clear photo of the packaged surplus food for NGO verification.
            </p>

            {form.imagePreview ? (
              <div className={styles.previewWrap}>
                <img src={form.imagePreview} alt="Food preview" className={styles.previewImg} />
                <button
                  type="button"
                  className={styles.removeImgBtn}
                  onClick={() => setForm((prev) => ({ ...prev, imagePreview: '', imageFile: null }))}
                  aria-label="Remove uploaded image"
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <label className={styles.uploadBox}>
                <Upload size={20} />
                <span className={styles.uploadTitle}>Upload food image</span>
                <span className={styles.uploadHint}>PNG or JPG up to 4 MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            )}
            {errors.image && <p className={styles.errText}>{errors.image}</p>}

            <div className={styles.actionStack}>
              <Button type="submit" fullWidth size="lg" loading={submitting}>
                {isEditing ? 'Update & publish listing' : 'Publish listing'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                disabled={submitting}
                onClick={() => handleSubmit(true)}
              >
                Save draft
              </Button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
