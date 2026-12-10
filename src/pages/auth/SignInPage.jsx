import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateSignInForm } from '../../utils/validators';
import styles from './AuthPages.module.css';

const REMEMBERED_EMAIL_KEY = 'foodloop_remembered_email';

export function SignInPage() {
  const savedEmail = (() => {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  })();

  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signInDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const redirectByRole = (role) => {
    navigate(role === 'ngo' ? '/ngo/overview' : '/donor/overview', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const validation = validateSignInForm({ email, password });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const user = await signIn({ email, password });
      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // ignore storage errors
      }
      showToast({
        title: `Welcome back, ${user.organizationName}`,
        message: 'Your workspace is ready.',
      });
      redirectByRole(user.role);
    } catch (err) {
      setFormError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setSubmitting(true);
    setFormError('');
    try {
      const user = await signInDemo(role);
      showToast({
        title: `Demo session active`,
        message: `Signed in as ${user.organizationName}.`,
      });
      redirectByRole(user.role);
    } catch (err) {
      setFormError(err.message || 'Could not start demo session.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>Sign in to FoodLoop</h1>
        <p className={styles.subtitle}>
          Enter your organization email and password to access your workspace.
        </p>
      </div>

      {formError && (
        <div className={styles.alertError} role="alert">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input
          label="Email address"
          type="email"
          name="email"
          placeholder="you@organization.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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

        <div className={styles.rowBetween}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember my email</span>
          </label>
          <Link to="/forgot-password" className={styles.textLink}>
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Sign in
        </Button>
      </form>

      <div className={styles.demoBox}>
        <p className={styles.demoLabel}>Prototype quick access (sample demo accounts)</p>
        <div className={styles.demoActions}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleDemoLogin('donor')}
            disabled={submitting}
          >
            Demo Donor (Green Leaf Kitchen)
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleDemoLogin('ngo')}
            disabled={submitting}
          >
            Demo NGO (Hope Community)
          </Button>
        </div>
      </div>

      <p className={styles.footerPrompt}>
        New to FoodLoop?{' '}
        <Link to="/register" className={styles.textLink}>
          Create an account
        </Link>
      </p>
    </div>
  );
}
