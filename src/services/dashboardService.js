import { API_ORIGIN, apiRequest, USE_MOCK_API } from './api';
import { fetchFoodListings } from './foodService';
import { fetchDonorRequests, fetchNgoRequests } from './requestService';
import { fetchNotifications } from './notificationService';
import { isExpiringSoon } from '../utils/formatters';
import defaultMealImg from '../assets/food-packed-meals.jpg';
import vegetableRiceImg from '../assets/food-vegetable-rice.jpg';
import bakeryBreadImg from '../assets/food-bakery-bread.jpg';
import seasonalFruitsImg from '../assets/food-seasonal-fruits.jpg';

const UI_STATUS_MAP = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  PICKED_UP: 'Picked up',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

function resolveListingImage(item) {
  if (item.image) {
    return item.image.startsWith('/uploads/') ? `${API_ORIGIN}${item.image}` : item.image;
  }
  if (item.category === 'Bakery') return bakeryBreadImg;
  if (item.category === 'Fruits and vegetables') return seasonalFruitsImg;
  if (item.foodName?.toLowerCase().includes('rice')) return vegetableRiceImg;
  return defaultMealImg;
}

function normalizeRequests(list = []) {
  return list.map((req) => ({
    ...req,
    status: UI_STATUS_MAP[req.status] || req.status,
  }));
}

function normalizeListings(list = []) {
  return list.map((item) => ({
    ...item,
    image: resolveListingImage(item),
  }));
}

export async function fetchDonorDashboardData(user) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/dashboard/donor');
    return {
      summary: data.summary,
      activeListings: normalizeListings(data.activeListings),
      pendingRequests: normalizeRequests(data.pendingRequests),
      recentActivity: data.recentActivity || [],
    };
  }

  const [listings, requests, notifications] = await Promise.all([
    fetchFoodListings({ donorId: user.id }),
    fetchDonorRequests(user.id),
    fetchNotifications('donor'),
  ]);

  const activeListings = listings.filter(
    (l) => l.status === 'Available' || l.status === 'Requested' || l.status === 'Approved'
  );
  const pendingRequests = requests.filter((r) => r.status === 'Pending');
  const completedDonationsCount = listings.filter((l) => l.status === 'Completed').length;
  const expiringSoonCount = activeListings.filter((l) =>
    isExpiringSoon(l.expiryDeadline, 5)
  ).length;

  return {
    summary: {
      activeListingsCount: activeListings.length,
      pendingRequestsCount: pendingRequests.length,
      completedDonationsCount,
      expiringSoonCount,
    },
    activeListings,
    pendingRequests,
    recentActivity: notifications,
  };
}

export async function fetchNgoDashboardData(user) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/dashboard/ngo');
    return {
      summary: data.summary,
      availableListings: normalizeListings(data.availableListings),
      upcomingPickups: normalizeRequests(data.upcomingPickups),
      recentActivity: data.recentActivity || [],
    };
  }

  const [availableListings, requests, notifications] = await Promise.all([
    fetchFoodListings({ onlyAvailableForNgo: true }),
    fetchNgoRequests(user.id),
    fetchNotifications('ngo'),
  ]);

  const pendingRequests = requests.filter((r) => r.status === 'Pending');
  const upcomingPickups = requests.filter(
    (r) => r.status === 'Approved' || r.status === 'Picked up'
  );
  const completedCollectionsCount = requests.filter((r) => r.status === 'Completed').length;

  return {
    summary: {
      availableFoodCount: availableListings.length,
      pendingRequestsCount: pendingRequests.length,
      approvedPickupsCount: upcomingPickups.length,
      completedCollectionsCount,
    },
    availableListings,
    upcomingPickups,
    recentActivity: notifications,
  };
}
