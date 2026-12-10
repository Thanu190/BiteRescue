import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Utensils,
  Inbox,
  History,
  Building2,
  Settings,
  LogOut,
  Search,
  CheckSquare,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import styles from './DashboardSidebar.module.css';

const DONOR_NAV = [
  { label: 'Overview', to: '/donor/overview', icon: LayoutDashboard },
  { label: 'My food listings', to: '/donor/listings', icon: Utensils },
  { label: 'Pickup requests', to: '/donor/requests', icon: Inbox },
  { label: 'Donation history', to: '/donor/history', icon: History },
  { label: 'Organization profile', to: '/donor/profile', icon: Building2 },
  { label: 'Settings', to: '/donor/settings', icon: Settings },
];

const NGO_NAV = [
  { label: 'Overview', to: '/ngo/overview', icon: LayoutDashboard },
  { label: 'Find food', to: '/ngo/find-food', icon: Search },
  { label: 'My pickup requests', to: '/ngo/requests', icon: Inbox },
  { label: 'Approved pickups', to: '/ngo/approved', icon: CheckSquare },
  { label: 'Donation history', to: '/ngo/history', icon: History },
  { label: 'Organization profile', to: '/ngo/profile', icon: Building2 },
  { label: 'Settings', to: '/ngo/settings', icon: Settings },
];

export function DashboardSidebar({ role, organizationName, mobileOpen, onClose, onSignOut }) {
  const navItems = role === 'ngo' ? NGO_NAV : DONOR_NAV;
  const roleLabel = role === 'ngo' ? 'NGO Workspace' : 'Donor Workspace';

  return (
    <>
      {mobileOpen && (
        <div
          className={styles.overlay}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${styles.sidebar} ${mobileOpen ? styles.open : ''}`}
        aria-label="Workspace navigation"
      >
        <div className={styles.top}>
          <NavLink to="/" className={styles.brand} onClick={onClose}>
            <Logo size="sm" />
          </NavLink>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.orgCard}>
          <span className={styles.roleTag}>{roleLabel}</span>
          <p className={styles.orgName}>{organizationName}</p>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.active : ''}`
                }
              >
                <Icon size={17} strokeWidth={1.75} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className={styles.footer}>
          <button type="button" className={styles.signOutBtn} onClick={onSignOut}>
            <LogOut size={17} strokeWidth={1.75} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
