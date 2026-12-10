import { Link, Outlet } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import styles from './AuthLayout.module.css';

export function AuthLayout() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link to="/" aria-label="Return to FoodLoop home">
            <Logo />
          </Link>
          <Link to="/" className={styles.backLink}>
            Back to home
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <span>FoodLoop — Coordinated Surplus Food Redistribution</span>
      </footer>
    </div>
  );
}
