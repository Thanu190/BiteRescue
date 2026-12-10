import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { DashboardSidebar } from '../components/layout/DashboardSidebar';
import { DashboardTopbar } from '../components/layout/DashboardTopbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import styles from './DashboardLayout.module.css';

const PAGE_TITLES = [
  { match: '/donor/overview', title: 'Overview' },
  { match: '/donor/listings', title: 'My food listings' },
  { match: '/donor/add-food', title: 'Add food donation' },
  { match: '/donor/edit-food', title: 'Edit food listing' },
  { match: '/donor/requests', title: 'Pickup requests' },
  { match: '/donor/history', title: 'Donation history' },
  { match: '/donor/profile', title: 'Organization profile' },
  { match: '/donor/settings', title: 'Settings' },
  { match: '/ngo/overview', title: 'Overview' },
  { match: '/ngo/find-food', title: 'Find food' },
  { match: '/ngo/food/', title: 'Donation details' },
  { match: '/ngo/requests', title: 'My pickup requests' },
  { match: '/ngo/approved', title: 'Approved pickups' },
  { match: '/ngo/history', title: 'Donation history' },
  { match: '/ngo/profile', title: 'Organization profile' },
  { match: '/ngo/settings', title: 'Settings' },
];

export function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const matched = PAGE_TITLES.find((item) => location.pathname.startsWith(item.match));
  const pageTitle = matched ? matched.title : 'Workspace';

  const handleSignOut = async () => {
    await signOut();
    showToast({
      title: 'Signed out',
      message: 'You have been signed out of your FoodLoop workspace.',
      type: 'info',
    });
    navigate('/');
  };

  return (
    <div className={styles.shell}>
      <DashboardSidebar
        role={user?.role}
        organizationName={user?.organizationName}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onSignOut={handleSignOut}
      />

      <div className={styles.mainColumn}>
        <DashboardTopbar
          pageTitle={pageTitle}
          user={user}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className={styles.content}>
          <div className={styles.container}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
