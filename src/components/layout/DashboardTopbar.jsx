import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ChevronDown, User, Settings, LogOut } from 'lucide-react';
import { NotificationMenu } from './NotificationMenu';
import styles from './DashboardTopbar.module.css';

export function DashboardTopbar({ pageTitle, user, onOpenMobileMenu, onSignOut }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const base = user?.role === 'ngo' ? '/ngo' : '/donor';
  const initials = (user?.organizationName || 'FL')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <h1 className={styles.title}>{pageTitle}</h1>
      </div>

      <div className={styles.right}>
        <NotificationMenu role={user?.role} />

        <div className={styles.profileMenu} ref={menuRef}>
          <button
            type="button"
            className={styles.profileTrigger}
            onClick={() => setProfileOpen((o) => !o)}
            aria-expanded={profileOpen}
          >
            <span className={styles.avatar} aria-hidden="true">
              {initials}
            </span>
            <span className={styles.orgMeta}>
              <span className={styles.orgName}>{user?.organizationName}</span>
              <span className={styles.contactName}>{user?.contactPerson}</span>
            </span>
            <ChevronDown size={15} className={styles.chevron} />
          </button>

          {profileOpen && (
            <div className={styles.dropdown}>
              <Link
                to={`${base}/profile`}
                className={styles.dropdownItem}
                onClick={() => setProfileOpen(false)}
              >
                <User size={15} />
                Organization profile
              </Link>
              <Link
                to={`${base}/settings`}
                className={styles.dropdownItem}
                onClick={() => setProfileOpen(false)}
              >
                <Settings size={15} />
                Settings
              </Link>
              <div className={styles.divider} />
              <button
                type="button"
                className={`${styles.dropdownItem} ${styles.signOut}`}
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
