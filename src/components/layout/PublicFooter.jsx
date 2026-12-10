import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import styles from './PublicFooter.module.css';

export function PublicFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brandCol}>
          <Logo size="sm" />
          <p className={styles.summary}>
            Coordinated surplus food redistribution between kitchens, canteens, bakeries and
            community organizations.
          </p>
        </div>

        <div className={styles.linkGroup}>
          <h3 className={styles.colTitle}>Platform</h3>
          <a href="/#how-it-works">How it works</a>
          <a href="/#for-donors">For food donors</a>
          <a href="/#for-ngos">For NGOs</a>
          <a href="/#about">About FoodLoop</a>
        </div>

        <div className={styles.linkGroup}>
          <h3 className={styles.colTitle}>Get started</h3>
          <Link to="/signin">Sign in</Link>
          <Link to="/register?role=donor">Become a donor</Link>
          <Link to="/register?role=ngo">Join as an NGO</Link>
        </div>

        <div className={styles.linkGroup}>
          <h3 className={styles.colTitle}>Prototype scope</h3>
          <p className={styles.note}>
            Academic DevOps engineering project with sample operational data prepared for
            Node.js &amp; MongoDB integration.
          </p>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} FoodLoop. Built for responsible surplus coordination.</span>
        <span>Demo figures shown on this site are illustrative examples.</span>
      </div>
    </footer>
  );
}
