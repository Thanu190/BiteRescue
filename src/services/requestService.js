import { apiRequest, simulateLatency, USE_MOCK_API } from './api';
import { INITIAL_HISTORY, INITIAL_PICKUP_REQUESTS } from './mockData';
import { getMockListingsRef, updateMockListingStatus } from './foodService';

let mockRequests = [...INITIAL_PICKUP_REQUESTS];
let mockHistory = [...INITIAL_HISTORY];

const UI_STATUS_MAP = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  PICKED_UP: 'Picked up',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

const API_STATUS_MAP = {
  Pending: 'PENDING',
  Approved: 'APPROVED',
  'Picked up': 'PICKED_UP',
  Completed: 'COMPLETED',
  Rejected: 'REJECTED',
  Cancelled: 'CANCELLED',
};

function formatRequestForUi(req) {
  if (!req) return null;
  return {
    ...req,
    status: UI_STATUS_MAP[req.status] || req.status,
  };
}

export async function fetchDonorRequests(donorId) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/requests/incoming');
    return (data.requests || []).map(formatRequestForUi);
  }
  await simulateLatency(220);
  return mockRequests
    .filter((req) => req.donorId === donorId)
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
}

export async function fetchNgoRequests(ngoId) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/requests/my-requests');
    return (data.requests || []).map(formatRequestForUi);
  }
  await simulateLatency(220);
  return mockRequests
    .filter((req) => req.ngoId === ngoId)
    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
}

export async function createPickupRequest(foodId, payload, ngoUser) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/requests', {
      method: 'POST',
      body: {
        foodId,
        requestedQuantity: Number(payload.requestedQuantity),
        contactPerson: payload.contactPerson,
        contactPhone: payload.contactPhone,
        pickupNotes: payload.pickupNotes,
      },
    });
    return formatRequestForUi(data.request);
  }

  await simulateLatency(300);
  const listings = getMockListingsRef();
  const food = listings.find((f) => f.id === foodId);

  if (!food) throw new Error('Food listing not found.');
  if (food.status === 'Expired' || food.status === 'Completed' || food.status === 'Unavailable') {
    throw new Error('This listing is no longer accepting pickup requests.');
  }

  const newRequest = {
    id: `req-${Date.now()}`,
    foodId: food.id,
    foodName: food.foodName,
    category: food.category,
    donorId: food.donorId,
    donorName: food.donorName,
    pickupAddress: food.pickupAddress,
    pickupInstructions: food.pickupInstructions,
    ngoId: ngoUser.id,
    ngoName: ngoUser.organizationName,
    ngoRegistration: ngoUser.registrationNumber || 'Registered Partner',
    ngoServiceArea: ngoUser.serviceArea || 'Bengaluru',
    contactPerson: payload.contactPerson.trim(),
    contactPhone: payload.contactPhone.trim(),
    requestedQuantity: Number(payload.requestedQuantity),
    unit: food.unit,
    pickupNotes: payload.pickupNotes?.trim() || 'Standard NGO pickup scheduled.',
    status: 'Pending',
    requestedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableUntil: food.availableUntil,
  };

  mockRequests = [newRequest, ...mockRequests];
  if (food.status === 'Available') {
    updateMockListingStatus(food.id, { status: 'Requested' });
  }
  return { ...newRequest };
}

export async function updatePickupRequestStatus(requestId, nextStatus) {
  if (!USE_MOCK_API) {
    let data;
    if (nextStatus === 'Approved') {
      data = await apiRequest(`/requests/${requestId}/approve`, { method: 'PATCH' });
    } else if (nextStatus === 'Rejected') {
      data = await apiRequest(`/requests/${requestId}/reject`, { method: 'PATCH' });
    } else if (nextStatus === 'Cancelled') {
      data = await apiRequest(`/requests/${requestId}/cancel`, { method: 'PATCH' });
    } else {
      data = await apiRequest(`/requests/${requestId}/status`, {
        method: 'PATCH',
        body: { status: API_STATUS_MAP[nextStatus] || nextStatus },
      });
    }
    return formatRequestForUi(data.request);
  }

  await simulateLatency(240);
  let target = null;
  mockRequests = mockRequests.map((req) => {
    if (req.id === requestId) {
      target = { ...req, status: nextStatus, updatedAt: new Date().toISOString() };
      return target;
    }
    return req;
  });

  if (!target) throw new Error('Pickup request not found.');

  if (nextStatus === 'Approved') {
    updateMockListingStatus(target.foodId, { status: 'Approved' });
  } else if (nextStatus === 'Completed') {
    updateMockListingStatus(target.foodId, { status: 'Completed' });
    mockHistory = [
      {
        id: `hist-${Date.now()}`,
        foodName: target.foodName,
        category: target.category,
        quantity: target.requestedQuantity,
        unit: target.unit,
        donorId: target.donorId,
        donorName: target.donorName,
        ngoId: target.ngoId,
        ngoName: target.ngoName,
        date: new Date().toISOString(),
        status: 'Completed',
      },
      ...mockHistory,
    ];
  } else if (nextStatus === 'Cancelled' || nextStatus === 'Rejected') {
    const activeOthers = mockRequests.some(
      (r) => r.foodId === target.foodId && (r.status === 'Pending' || r.status === 'Approved')
    );
    if (!activeOthers) {
      updateMockListingStatus(target.foodId, { status: 'Available' });
    }
  }

  return { ...target };
}

export async function fetchDonationHistory(user) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/requests/history');
    return data.history || [];
  }

  await simulateLatency(220);
  if (user.role === 'donor') {
    return mockHistory.filter((h) => h.donorId === user.id);
  }
  return mockHistory.filter((h) => h.ngoId === user.id);
}
