import { apiRequest, simulateLatency, USE_MOCK_API } from './api';
import { INITIAL_NOTIFICATIONS } from './mockData';

let mockNotifications = [...INITIAL_NOTIFICATIONS];

export async function fetchNotifications(role) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/notifications');
    return data.notifications || [];
  }

  await simulateLatency(140);
  return mockNotifications
    .filter((n) => n.role === role)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function markNotificationRead(id) {
  if (!USE_MOCK_API) {
    return apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
  }

  mockNotifications = mockNotifications.map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  return { id, read: true };
}

export async function markAllNotificationsRead(role) {
  if (!USE_MOCK_API) {
    return apiRequest('/notifications/read-all', { method: 'PATCH' });
  }

  mockNotifications = mockNotifications.map((n) =>
    n.role === role ? { ...n, read: true } : n
  );
  return { updated: true };
}
