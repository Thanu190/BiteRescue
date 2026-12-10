import { useState } from 'react';
import { Building2, Pencil, Upload } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DONOR_ORGANIZATION_TYPES } from '../../utils/constants';
import { validateEmail, validatePhone } from '../../utils/validators';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const isDonor = user.role === 'donor';

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    organizationName: user.organizationName || '',
    contactPerson: user.contactPerson || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
    organizationType: user.organizationType || 'Restaurant',
    locality: user.locality || '',
    operatingHours: user.operatingHours || '',
    serviceArea: user.serviceArea || '',
    registrationNumber: user.registrationNumber || '',
    description: user.description || '',
    logoPreview: user.logoPreview || '',
  });

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateField('logoPreview', reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.organizationName.trim()) nextErrors.organizationName = 'Organization name is required.';
    if (!form.contactPerson.trim()) nextErrors.contactPerson = 'Contact person is required.';
    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;
    const phoneErr = validatePhone(form.phone);
    if (phoneErr) nextErrors.phone = phoneErr;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await updateProfile(form);
      setEditing(false);
      showToast({
        title: 'Profile updated',
        message: 'Your organization details have been saved.',
      });
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.heading}>Organization profile</h2>
          <p className={styles.subtext}>
            Manage your public coordination details visible to {isDonor ? 'NGOs' : 'food donors'}.
          </p>
        </div>

        {!editing && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil size={15} />
            Edit profile
          </Button>
        )}
      </div>

      <form onSubmit={handleSave} className={styles.card} noValidate>
        <div className={styles.identityBanner}>
          <div className={styles.logoBox}>
            {form.logoPreview ? (
              <img src={form.logoPreview} alt={form.organizationName} className={styles.logoImg} />
            ) : (
              <Building2 size={24} />
            )}
          </div>
          <div>
            <h3 className={styles.orgName}>{user.organizationName}</h3>
            <p className={styles.orgType}>
              {isDonor ? user.organizationType || 'Food donor' : 'Verified NGO partner'}
            </p>
            {editing && (
              <label className={styles.uploadLabel}>
                <Upload size={13} />
                Upload organization logo
                <input type="file" accept="image/*" onChange={handleLogoChange} className="sr-only" />
              </label>
            )}
          </div>
        </div>

        <div className={styles.grid}>
          <Input
            label="Organization name"
            value={form.organizationName}
            disabled={!editing}
            onChange={(e) => updateField('organizationName', e.target.value)}
            error={errors.organizationName}
            required
          />
          <Input
            label="Contact person"
            value={form.contactPerson}
            disabled={!editing}
            onChange={(e) => updateField('contactPerson', e.target.value)}
            error={errors.contactPerson}
            required
          />
          <Input
            label="Email address"
            type="email"
            value={form.email}
            disabled={!editing}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            required
          />
          <Input
            label="Phone number"
            type="tel"
            value={form.phone}
            disabled={!editing}
            onChange={(e) => updateField('phone', e.target.value)}
            error={errors.phone}
            required
          />
        </div>

        <Input
          label={isDonor ? 'Pickup address' : 'Organization address'}
          value={form.address}
          disabled={!editing}
          onChange={(e) => updateField('address', e.target.value)}
        />

        {isDonor ? (
          <div className={styles.grid}>
            <Select
              label="Organization type"
              options={DONOR_ORGANIZATION_TYPES}
              value={form.organizationType}
              disabled={!editing}
              onChange={(e) => updateField('organizationType', e.target.value)}
            />
            <Input
              label="Operating hours"
              placeholder="e.g., 10:00 AM – 10:00 PM"
              value={form.operatingHours}
              disabled={!editing}
              onChange={(e) => updateField('operatingHours', e.target.value)}
            />
          </div>
        ) : (
          <div className={styles.grid}>
            <Input
              label="Service area"
              value={form.serviceArea}
              disabled={!editing}
              onChange={(e) => updateField('serviceArea', e.target.value)}
            />
            <Input
              label="Registration information"
              value={form.registrationNumber}
              disabled={!editing}
              onChange={(e) => updateField('registrationNumber', e.target.value)}
            />
          </div>
        )}

        <Textarea
          label="Organization description"
          placeholder="Briefly describe your kitchen or community distribution mission."
          value={form.description}
          disabled={!editing}
          onChange={(e) => updateField('description', e.target.value)}
        />

        {editing && (
          <div className={styles.formActions}>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditing(false);
                setErrors({});
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
