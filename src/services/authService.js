import { apiRequest, clearAuthToken, setAuthToken, simulateLatency, USE_MOCK_API } from './api';
import { DEMO_USERS } from './mockData';

const mockUsers = [...DEMO_USERS];
let currentMockUser = null;
const SESSION_PREF_KEY = 'foodloop_demo_user_id';

function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    role: String(user.role || '').toLowerCase(),
  };
}

function saveDemoSessionId(userId) {
  try {
    if (userId) sessionStorage.setItem(SESSION_PREF_KEY, userId);
    else sessionStorage.removeItem(SESSION_PREF_KEY);
  } catch {
    // Ignore storage failures
  }
}

function readDemoSessionId() {
  try {
    return sessionStorage.getItem(SESSION_PREF_KEY);
  } catch {
    return null;
  }
}

export async function login({ email, password, roleHint }) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipUnauthorizedHandler: true,
    });
    if (data?.token) setAuthToken(data.token);
    return normalizeUser(data.user);
  }

  await simulateLatency(350);
  const normalizedEmail = (email || '').trim().toLowerCase();
  let matched = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!matched && roleHint) {
    matched = mockUsers.find((u) => u.role === roleHint);
  }
  if (!matched) {
    if (!password || password.length < 6) {
      throw new Error('Invalid email or password.');
    }
    const fallbackRole =
      normalizedEmail.includes('ngo') || normalizedEmail.includes('hope') ? 'ngo' : 'donor';
    matched = { ...mockUsers.find((u) => u.role === fallbackRole), email: normalizedEmail };
  }
  currentMockUser = matched;
  saveDemoSessionId(matched.id);
  return normalizeUser(matched);
}

export async function loginAsDemo(role) {
  if (!USE_MOCK_API) {
    const demoEmail =
      role === 'ngo' ? 'vikram@hopecommunity.example' : 'ananya@greenleafkitchen.example';
    return login({ email: demoEmail, password: 'Demo@1234' });
  }

  await simulateLatency(200);
  const demo = mockUsers.find((u) => u.role === role) || mockUsers[0];
  currentMockUser = demo;
  saveDemoSessionId(demo.id);
  return normalizeUser(demo);
}

export async function register(payload) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        ...payload,
        role: String(payload.role || '').toUpperCase(),
      },
      skipUnauthorizedHandler: true,
    });
    if (data?.token) setAuthToken(data.token);
    return normalizeUser(data.user);
  }

  await simulateLatency(400);
  const exists = mockUsers.some(
    (u) => u.email.toLowerCase() === (payload.email || '').trim().toLowerCase()
  );
  if (exists) {
    throw new Error('An account with this email already exists.');
  }

  const newUser = {
    id: `${payload.role}-${Date.now()}`,
    role: payload.role,
    organizationName: payload.organizationName.trim(),
    contactPerson: payload.contactPerson.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    organizationType: payload.role === 'donor' ? payload.organizationType : undefined,
    serviceArea: payload.role === 'ngo' ? payload.serviceArea.trim() : undefined,
    registrationNumber: payload.role === 'ngo' ? payload.registrationNumber?.trim() || '' : undefined,
    address: payload.address?.trim() || (payload.role === 'ngo' ? payload.serviceArea : 'Bengaluru'),
    locality: payload.locality || 'Bengaluru',
    operatingHours: payload.role === 'donor' ? '9:00 AM – 9:00 PM' : undefined,
    description: '',
    verified: false,
    createdAt: new Date().toISOString(),
  };

  mockUsers.push(newUser);
  currentMockUser = newUser;
  saveDemoSessionId(newUser.id);
  return normalizeUser(newUser);
}

export async function fetchCurrentUser() {
  if (!USE_MOCK_API) {
    try {
      const data = await apiRequest('/auth/me', { skipUnauthorizedHandler: true });
      return normalizeUser(data?.user);
    } catch (err) {
      if (err.status === 401) return null;
      throw err;
    }
  }

  await simulateLatency(120);
  if (currentMockUser) return normalizeUser(currentMockUser);
  const storedId = readDemoSessionId();
  if (storedId) {
    const found = mockUsers.find((u) => u.id === storedId);
    if (found) {
      currentMockUser = found;
      return normalizeUser(found);
    }
  }
  return null;
}

export async function updateOrganizationProfile(userId, updates) {
  if (!USE_MOCK_API) {
    const data = await apiRequest('/users/profile', {
      method: 'PUT',
      body: updates,
    });
    return normalizeUser(data.user);
  }

  await simulateLatency(300);
  const idx = mockUsers.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    mockUsers[idx] = { ...mockUsers[idx], ...updates };
    currentMockUser = mockUsers[idx];
    return normalizeUser(mockUsers[idx]);
  }
  if (currentMockUser) {
    currentMockUser = { ...currentMockUser, ...updates };
    return normalizeUser(currentMockUser);
  }
  throw new Error('User session not found.');
}

export async function requestPasswordReset(email) {
  if (!USE_MOCK_API) {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipUnauthorizedHandler: true,
    });
  }
  await simulateLatency(320);
  return {
    message: `If an account exists for ${email}, a password reset link has been sent.`,
  };
}

export async function resetPassword({ token, password }) {
  if (!USE_MOCK_API) {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: { token, password },
      skipUnauthorizedHandler: true,
    });
  }
  await simulateLatency(320);
  return { message: 'Your password has been updated. You can now sign in.' };
}

export async function logout() {
  if (!USE_MOCK_API) {
    await apiRequest('/auth/logout', {
      method: 'POST',
      skipUnauthorizedHandler: true,
    }).catch(() => {});
    clearAuthToken();
  }
  currentMockUser = null;
  saveDemoSessionId(null);
}
