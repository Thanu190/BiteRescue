import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { resetPassword } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import { validatePassword } from '../../utils/validators';
import styles from './AuthPages.module.css';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || 'demo-reset-token';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const passErr = validatePassword(password);
    if (passErr) nextErrors.password = passErr;
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      await resetPassword({ token, password });
      showToast({
        title: 'Password updated',
        message: 'Sign in using your new password.',
      });
      navigate('/signin', { replace: true });
    } catch (err) {
      setErrors({ password: err.message || 'Unable to reset password.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>Choose a new password</h1>
        <p className={styles.subtitle}>
          Create a strong password with at least 8 characters for your FoodLoop account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input
          label="New password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Minimum 8 characters"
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

        <Input
          label="Confirm new password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          required
        />

        <Button type="submit" fullWidth size="lg" loading={loading}>
          Update password
        </Button>
      </form>

      <p className={styles.footerPrompt}>
        <Link to="/signin" className={styles.textLink}>
          Return to sign in
        </Link>
      </p>
    </div>
  );
}
