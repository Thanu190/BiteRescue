import { API_ORIGIN, apiRequest, simulateLatency, USE_MOCK_API } from './api';
import { INITIAL_FOOD_LISTINGS } from './mockData';
import defaultMealImg from '../assets/food-packed-meals.jpg';
import vegetableRiceImg from '../assets/food-vegetable-rice.jpg';
import bakeryBreadImg from '../assets/food-bakery-bread.jpg';
import seasonalFruitsImg from '../assets/food-seasonal-fruits.jpg';

let mockListings = [...INITIAL_FOOD_LISTINGS];

function resolveCategoryImage(item) {
  if (item.image) {
    if (item.image.startsWith('/uploads/')) {
      return `${API_ORIGIN}${item.image}`;
    }
    return item.image;
  }
  if (item.category === 'Bakery') return bakeryBreadImg;
  if (item.category === 'Fruits and vegetables') return seasonalFruitsImg;
  if (item.foodName?.toLowerCase().includes('rice')) return vegetableRiceImg;
  return defaultMealImg;
}

function normalizeListing(item) {
  if (!item) return null;
  return {
    ...item,
    image: resolveCategoryImage(item),
  };
}

export function getMockListingsRef() {
  return mockListings;
}

export function updateMockListingStatus(foodId, updates) {
  mockListings = mockListings.map((item) =>
    item.id === foodId ? { ...item, ...updates } : item
  );
}

export async function fetchFoodListings(filters = {}) {
  if (!USE_MOCK_API) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all' && key !== 'donorId') {
        params.set(key, String(val));
      }
    });

    const endpoint = filters.donorId
      ? `/food/my-listings${params.toString() ? `?${params.toString()}` : ''}`
      : `/food${params.toString() ? `?${params.toString()}` : ''}`;

    const data = await apiRequest(endpoint);
    return (data.listings || []).map(normalizeListing);
  }

  await simulateLatency(220);
  let results = [...mockListings];

  if (filters.donorId) {
    results = results.filter((item) => item.donorId === filters.donorId);
  }
  if (filters.onlyAvailableForNgo) {
    results = results.filter(
      (item) => item.status === 'Available' || item.status === 'Requested'
    );
  }
  if (filters.status && filters.status !== 'all') {
    results = results.filter((item) => item.status === filters.status);
  }
  if (filters.category && filters.category !== 'all') {
    results = results.filter((item) => item.category === filters.category);
  }
  if (filters.locality && filters.locality !== 'all') {
    results = results.filter((item) =>
      item.locality.toLowerCase().includes(filters.locality.toLowerCase())
    );
  }
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    results = results.filter(
      (item) =>
        item.foodName.toLowerCase().includes(q) ||
        item.donorName.toLowerCase().includes(q) ||
        item.locality.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  if (filters.sort === 'expiry') {
    results.sort(
      (a, b) => new Date(a.expiryDeadline).getTime() - new Date(b.expiryDeadline).getTime()
    );
  } else if (filters.sort === 'quantity') {
    results.sort((a, b) => b.quantity - a.quantity);
  } else {
    results.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  return results;
}

export async function fetchFoodListingById(id) {
  if (!USE_MOCK_API) {
    const data = await apiRequest(`/food/${id}`);
    return normalizeListing(data.listing);
  }

  await simulateLatency(180);
  const found = mockListings.find((item) => item.id === id);
  if (!found) {
    throw new Error('Food listing could not be found.');
  }
  return { ...found };
}

export async function createFoodListing(payload, user) {
  if (!USE_MOCK_API) {
    let body = payload;
    if (payload.imageFile instanceof File) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (key === 'imagePreview' || value === undefined || value === null) return;
        formData.append(key, value);
      });
      body = formData;
    }

    const data = await apiRequest('/food', {
      method: 'POST',
      body,
    });
    return normalizeListing(data.listing);
  }

  await simulateLatency(320);
  const newListing = {
    id: `food-${Date.now()}`,
    donorId: user.id,
    donorName: user.organizationName,
    donorType: user.organizationType || 'Food business',
    donorPhone: user.phone,
    foodName: payload.foodName.trim(),
    category: payload.category,
    description: payload.description.trim(),
    quantity: Number(payload.quantity),
    remainingQuantity: Number(payload.quantity),
    unit: payload.unit,
    preparedAt: payload.preparedAt || new Date().toISOString(),
    pickupAddress: payload.pickupAddress.trim(),
    locality: payload.locality.trim(),
    pickupInstructions: payload.pickupInstructions?.trim() || 'Coordinate at main reception.',
    availableFrom: payload.availableFrom,
    availableUntil: payload.availableUntil,
    expiryDeadline: payload.expiryDeadline,
    dietaryType: payload.dietaryType || 'Vegetarian',
    allergens: payload.allergens?.trim() || 'None specified',
    storageInstructions: payload.storageInstructions?.trim() || 'Keep covered in clean container.',
    safetyNotes: payload.safetyNotes?.trim() || 'Surplus fresh food safe for immediate redistribution.',
    image: payload.imagePreview || defaultMealImg,
    status: payload.isDraft ? 'Draft' : 'Available',
    createdAt: new Date().toISOString(),
  };

  mockListings = [newListing, ...mockListings];
  return { ...newListing };
}

export async function updateFoodListing(id, updates) {
  if (!USE_MOCK_API) {
    if (updates.status === 'Unavailable' && Object.keys(updates).length === 1) {
      const data = await apiRequest(`/food/${id}/unavailable`, { method: 'PATCH' });
      return normalizeListing(data.listing);
    }

    let body = updates;
    if (updates.imageFile instanceof File) {
      const formData = new FormData();
      Object.entries(updates).forEach(([key, value]) => {
        if (key === 'imagePreview' || value === undefined || value === null) return;
        formData.append(key, value);
      });
      body = formData;
    }

    const data = await apiRequest(`/food/${id}`, {
      method: 'PUT',
      body,
    });
    return normalizeListing(data.listing);
  }

  await simulateLatency(260);
  let updatedItem = null;
  mockListings = mockListings.map((item) => {
    if (item.id === id) {
      updatedItem = {
        ...item,
        ...updates,
        quantity: updates.quantity !== undefined ? Number(updates.quantity) : item.quantity,
      };
      return updatedItem;
    }
    return item;
  });

  if (!updatedItem) throw new Error('Listing not found.');
  return { ...updatedItem };
}

export async function deleteFoodListing(id) {
  if (!USE_MOCK_API) {
    return apiRequest(`/food/${id}`, {
      method: 'DELETE',
    });
  }

  await simulateLatency(220);
  mockListings = mockListings.filter((item) => item.id !== id);
  return { deleted: true, id };
}
