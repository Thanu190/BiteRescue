import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import styles from './PublicHeader.module.css';

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const navLinks = [
    { label: 'How it works', href: isHome ? '#how-it-works' : '/#how-it-works' },
    { label: 'For donors', href: isHome ? '#for-donors' : '/#for-donors' },
    { label: 'For NGOs', href: isHome ? '#for-ngos' : '/#for-ngos' },
    { label: 'About', href: isHome ? '#about' : '/#about' },
  ];

  const dashboardPath = user?.role === 'ngo' ? '/ngo/overview' : '/donor/overview';

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand} aria-label="FoodLoop home">
          <Logo />
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          {navLinks.map((item) => (
            <a key={item.label} href={item.href} className={styles.navLink}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <Link to={dashboardPath}>
              <Button size="sm" variant="primary">
                Open workspace
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/signin" className={styles.signInLink}>
                Sign in
              </Link>
              <Link to="/register">
                <Button size="sm" variant="primary">
                  Get started
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className={styles.mobileToggle}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className={styles.mobileDrawer}>
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={styles.mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className={styles.mobileActions}>
              {isAuthenticated ? (
                <Link to={dashboardPath} onClick={() => setMenuOpen(false)}>
                  <Button fullWidth variant="primary">
                    Open workspace
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/signin" onClick={() => setMenuOpen(false)}>
                    <Button fullWidth variant="secondary">
                      Sign in
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)}>
                    <Button fullWidth variant="primary">
                      Get started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
