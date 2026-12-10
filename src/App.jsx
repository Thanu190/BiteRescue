import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

import { LandingPage } from './pages/shared/LandingPage';
import { DonationHistoryPage } from './pages/shared/DonationHistoryPage';
import { ProfilePage } from './pages/shared/ProfilePage';
import { SettingsPage } from './pages/shared/SettingsPage';
import { NotFoundPage } from './pages/shared/NotFoundPage';

import { SignInPage } from './pages/auth/SignInPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

import { DonorOverviewPage } from './pages/donor/DonorOverviewPage';
import { DonorListingsPage } from './pages/donor/DonorListingsPage';
import { AddFoodPage } from './pages/donor/AddFoodPage';
import { DonorRequestsPage } from './pages/donor/DonorRequestsPage';

import { NgoOverviewPage } from './pages/ngo/NgoOverviewPage';
import { FindFoodPage } from './pages/ngo/FindFoodPage';
import { FoodDetailPage } from './pages/ngo/FoodDetailPage';
import { NgoRequestsPage } from './pages/ngo/NgoRequestsPage';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
            </Route>

            {/* Authentication Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* Donor Protected Workspace */}
            <Route element={<ProtectedRoute allowedRole="donor" />}>
              <Route path="/donor" element={<DashboardLayout />}>
                <Route index element={<Navigate to="/donor/overview" replace />} />
                <Route path="overview" element={<DonorOverviewPage />} />
                <Route path="listings" element={<DonorListingsPage />} />
                <Route path="add-food" element={<AddFoodPage />} />
                <Route path="edit-food/:id" element={<AddFoodPage />} />
                <Route path="requests" element={<DonorRequestsPage />} />
                <Route path="history" element={<DonationHistoryPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* NGO Protected Workspace */}
            <Route element={<ProtectedRoute allowedRole="ngo" />}>
              <Route path="/ngo" element={<DashboardLayout />}>
                <Route index element={<Navigate to="/ngo/overview" replace />} />
                <Route path="overview" element={<NgoOverviewPage />} />
                <Route path="find-food" element={<FindFoodPage />} />
                <Route path="food/:id" element={<FoodDetailPage />} />
                <Route path="requests" element={<NgoRequestsPage />} />
                <Route path="approved" element={<NgoRequestsPage approvedOnly />} />
                <Route path="history" element={<DonationHistoryPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* 404 */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
