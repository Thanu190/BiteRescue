import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Store, HeartHandshake } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/FormFields';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DONOR_ORGANIZATION_TYPES } from '../../utils/constants';
import { validateRegistrationForm } from '../../utils/validators';
import styles from './AuthPages.module.css';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'ngo' ? 'ngo' : 'donor';

  const [form, setForm] = useState({
    role: initialRole,
    organizationName: '',
    contactPerson: '',
    email: '',
    phone: '',
    password: '',
    organizationType: '',
    registrationNumber: '',
    serviceArea: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleRoleChange = (role) => {
    setForm((prev) => ({ ...prev, role }));
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const validation = validateRegistrationForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const created = await register(form);
      showToast({
        title: 'Account created',
        message: `Welcome to FoodLoop, ${created.organizationName}.`,
      });
      navigate(created.role === 'ngo' ? '/ngo/overview' : '/donor/overview', {
        replace: true,
      });
    } catch (err) {
      setFormError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>Create your FoodLoop account</h1>
        <p className={styles.subtitle}>
          Select your organization role to tailor your workspace and registration details.
        </p>
      </div>

      {formError && (
        <div className={styles.alertError} role="alert">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.roleGroup}>
          <span className={styles.roleGroupLabel}>Account type</span>
          <div className={styles.roleOptions} role="radiogroup" aria-label="Account type">
            <button
              type="button"
              role="radio"
              aria-checked={form.role === 'donor'}
              className={`${styles.roleOption} ${form.role === 'donor' ? styles.roleSelected : ''}`}
              onClick={() => handleRoleChange('donor')}
            >
              <Store size={18} />
              <div>
                <span className={styles.roleTitle}>Food donor</span>
                <span className={styles.roleDesc}>Restaurants, canteens, bakeries &amp; stores</span>
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={form.role === 'ngo'}
              className={`${styles.roleOption} ${form.role === 'ngo' ? styles.roleSelected : ''}`}
              onClick={() => handleRoleChange('ngo')}
            >
              <HeartHandshake size={18} />
              <div>
                <span className={styles.roleTitle}>NGO</span>
                <span className={styles.roleDesc}>Nonprofits &amp; community food teams</span>
              </div>
            </button>
          </div>
        </div>

        <Input
          label={form.role === 'ngo' ? 'NGO name' : 'Organization name'}
          placeholder={form.role === 'ngo' ? 'e.g., Hope Community Foundation' : 'e.g., Green Leaf Kitchen'}
          value={form.organizationName}
          onChange={(e) => updateField('organizationName', e.target.value)}
          error={errors.organizationName}
          required
        />

        {form.role === 'donor' && (
          <Select
            label="Organization type"
            placeholder="Select organization type"
            options={DONOR_ORGANIZATION_TYPES}
            value={form.organizationType}
            onChange={(e) => updateField('organizationType', e.target.value)}
            error={errors.organizationType}
            required
          />
        )}

        <div className={styles.twoCol}>
          <Input
            label="Contact person"
            placeholder="Full name"
            value={form.contactPerson}
            onChange={(e) => updateField('contactPerson', e.target.value)}
            error={errors.contactPerson}
            required
          />
          <Input
            label="Phone number"
            type="tel"
            placeholder="+91 98450 23140"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            error={errors.phone}
            required
          />
        </div>

        <Input
          label="Email address"
          type="email"
          placeholder="contact@organization.org"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={errors.email}
          required
        />

        {form.role === 'ngo' && (
          <>
            <Input
              label="Service area"
              placeholder="e.g., Indiranagar, Domlur & Koramangala"
              value={form.serviceArea}
              onChange={(e) => updateField('serviceArea', e.target.value)}
              error={errors.serviceArea}
              helperText="Neighborhoods or zones your collection team covers."
              required
            />
            <Input
              label="Organization registration number"
              placeholder="Optional (e.g., Trust / Society / Section 8 ID)"
              value={form.registrationNumber}
              onChange={(e) => updateField('registrationNumber', e.target.value)}
            />
          </>
        )}

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Minimum 8 characters"
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
          error={errors.password}
          required
          suffix={
            <button
              type="button"
              className={styles.eyeBtn}
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Create {form.role === 'ngo' ? 'NGO' : 'donor'} account
        </Button>
      </form>

      <p className={styles.footerPrompt}>
        Already have an account?{' '}
        <Link to="/signin" className={styles.textLink}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
