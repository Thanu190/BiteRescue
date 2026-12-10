import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { requestPasswordReset } from '../../services/authService';
import { validateEmail } from '../../utils/validators';
import styles from './AuthPages.module.css';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateEmail(email);
    setError(err);
    if (err) return;

    setLoading(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setSubmittedMsg(res.message);
    } catch (e2) {
      setError(e2.message || 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>Reset your password</h1>
        <p className={styles.subtitle}>
          Enter your registered organization email and we will send password reset instructions.
        </p>
      </div>

      {submittedMsg ? (
        <div className={styles.successBox}>
          <CheckCircle2 size={20} />
          <div>
            <p className={styles.successTitle}>Check your inbox</p>
            <p className={styles.successDesc}>{submittedMsg}</p>
            <div style={{ marginTop: 14 }}>
              <Link to="/reset-password" className={styles.textLink}>
                Open demo reset password screen →
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <Input
            label="Email address"
            type="email"
            placeholder="you@organization.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            required
          />
          <Button type="submit" fullWidth size="lg" loading={loading}>
            Send reset link
          </Button>
        </form>
      )}

      <p className={styles.footerPrompt}>
        Remembered your password?{' '}
        <Link to="/signin" className={styles.textLink}>
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
