import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    expiryReminders: true,
    pickupSmsAlerts: true,
    compactTables: false,
  });

  const togglePref = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    showToast({
      title: 'Preferences saved',
      message: 'Notification and workspace preferences have been updated.',
    });
  };

  return (
    <div className={styles.page}>
      <div>
        <h2 className={styles.heading}>Workspace settings</h2>
        <p className={styles.subtext}>
          Configure coordination alerts and environment configuration for {user.organizationName}.
        </p>
      </div>

      <form onSubmit={handleSave} className={styles.card}>
        <h3 className={styles.sectionTitle}>Notification preferences</h3>

        <div className={styles.toggleList}>
          <label className={styles.toggleRow}>
            <div>
              <span className={styles.toggleLabel}>Email coordination alerts</span>
              <span className={styles.toggleDesc}>
                Receive email notifications for new pickup requests and status approvals.
              </span>
            </div>
            <input
              type="checkbox"
              checked={prefs.emailNotifications}
              onChange={() => togglePref('emailNotifications')}
            />
          </label>

          <label className={styles.toggleRow}>
            <div>
              <span className={styles.toggleLabel}>Collection deadline reminders</span>
              <span className={styles.toggleDesc}>
                Alert when active food listings are within 2 hours of collection cutoff.
              </span>
            </div>
            <input
              type="checkbox"
              checked={prefs.expiryReminders}
              onChange={() => togglePref('expiryReminders')}
            />
          </label>

          <label className={styles.toggleRow}>
            <div>
              <span className={styles.toggleLabel}>Coordinator phone alerts</span>
              <span className={styles.toggleDesc}>
                Share dispatch confirmation updates with your designated contact number.
              </span>
            </div>
            <input
              type="checkbox"
              checked={prefs.pickupSmsAlerts}
              onChange={() => togglePref('pickupSmsAlerts')}
            />
          </label>
        </div>

        <div className={styles.actions}>
          <Button type="submit">Save preferences</Button>
        </div>
      </form>

      <section className={styles.card}>
        <h3 className={styles.sectionTitle}>Backend integration status</h3>
        <dl className={styles.envList}>
          <div>
            <dt>API endpoint</dt>
            <dd>
              <code>{import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}</code>
            </dd>
          </div>
          <div>
            <dt>Data mode</dt>
            <dd>
              {import.meta.env.VITE_USE_MOCK_API === 'false'
                ? 'Live Express API'
                : 'Prototype mock service layer'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
