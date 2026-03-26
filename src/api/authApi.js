/**
 * Frontend Auth Utilities
 * Standardized API calls for authentication
 */

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:5000';

function readStoredToken() {
  return String(localStorage.getItem('auth_token') || '').trim();
}

function storeAuthSession(data = {}) {
  const token = String(data?.session?.access_token || '').trim();
  const user = data?.user || null;

  if (token) {
    localStorage.setItem('auth_token', token);
  }

  if (user && typeof user === 'object') {
    localStorage.setItem('auth_user', JSON.stringify(user));
  }
}

function clearStoredSession() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
}

export async function registerUser(credentials) {
  try {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Registration failed',
      };
    }

    storeAuthSession(data.data || {});

    return {
      success: true,
      data: data.data,
      message: data.message,
    };
  } catch (error) {
    console.error('Register error:', error);
    return {
      success: false,
      error: 'NETWORK_ERROR',
    };
  }
}

export async function loginUser(credentials) {
  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Login failed',
      };
    }

    storeAuthSession(data.data || {});

    return {
      success: true,
      data: data.data,
      message: data.message,
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: 'NETWORK_ERROR',
    };
  }
}

export async function logoutUser() {
  try {
    const token = readStoredToken();
    const response = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json();

    clearStoredSession();

    return {
      success: data.success,
      message: data.message,
    };
  } catch (error) {
    console.error('Logout error:', error);
    clearStoredSession();
    return { success: true };
  }
}

export async function getSession() {
  try {
    const token = readStoredToken();

    if (!token) {
      return { success: false, error: 'NO_SESSION' };
    }

    const response = await fetch(`${API_URL}/api/auth/session`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      clearStoredSession();
      return { success: false, error: data.error || 'INVALID_CREDENTIALS' };
    }

    storeAuthSession(data.data || {});

    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error('Session error:', error);
    return { success: false, error: 'NETWORK_ERROR' };
  }
}

export async function requestPasswordReset(payload = {}) {
  try {
    const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: String(payload.email || '').trim().toLowerCase(),
        redirectTo: String(payload.redirectTo || '').trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'UNKNOWN_ERROR',
        message: data.message || '',
      };
    }

    return {
      success: true,
      message: data.message || 'If an account exists, a reset link has been sent.',
    };
  } catch (error) {
    console.error('Forgot password request error:', error);
    return {
      success: false,
      error: 'NETWORK_ERROR',
    };
  }
}

export async function resetPasswordWithRecovery(payload = {}) {
  try {
    const accessToken = String(payload.accessToken || '').trim();
    const refreshToken = String(payload.refreshToken || '').trim();
    const password = String(payload.password || '');
    const confirmPassword = String(payload.confirmPassword || '');

    const response = await fetch(`${API_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({
        refreshToken,
        password,
        confirmPassword,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'UNKNOWN_ERROR',
        message: data.message || '',
      };
    }

    return {
      success: true,
      data: data.data || null,
      message: data.message || 'Password updated successfully.',
    };
  } catch (error) {
    console.error('Reset password error:', error);
    return {
      success: false,
      error: 'NETWORK_ERROR',
    };
  }
}

export function getStoredUser() {
  try {
    const user = localStorage.getItem('auth_user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(readStoredToken() && getStoredUser());
}

export function clearAuth() {
  clearStoredSession();
}
