import axiosInstance, { storeTokens, clearTokens } from '@/lib/axios';

/**
 * Auth Service - Handles all authentication related API calls
 */

/**
 * Login user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User data with tokens
 */
export const login = async (email, password) => {
  const response = await axiosInstance.post('/admin/auth/login', {
    email,
    password,
  });

  const { data } = response.data;

  // Store tokens
  storeTokens(data.access_token, data.refresh_token);

  // Return user info
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
    user: {
      id: data.id,
      name: data.name,
      email: data.email,
    },
  };
};

/**
 * Logout user - clear all tokens and user data, then redirect
 */
export const logout = () => {
  clearTokens();
  if (typeof window !== 'undefined') {
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};

/**
 * Forgot password - send reset link to email
 * @param {string} email - User email
 * @returns {Promise<Object>} Response message
 */
export const forgotPassword = async (email) => {
  const response = await axiosInstance.post('/admin/auth/forgot-password', {
    email,
  });
  return response.data;
};

/**
 * Refresh access token using refresh token
 * @returns {Promise<string>} New access token
 */
export const refreshToken = async () => {
  const storedRefreshToken = localStorage.getItem('refreshToken');
  
  if (!storedRefreshToken) {
    throw new Error('No refresh token available');
  }

  const response = await axiosInstance.post('/admin/auth/refresh', {
    refresh_token: storedRefreshToken,
  });

  const { data } = response.data;
  storeTokens(data.access_token, data.refresh_token);
  
  return data.access_token;
};

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('accessToken');
};

/**
 * Get current user from stored token
 * @returns {Object|null} User info or null
 */
export const getCurrentUser = () => {
  if (typeof window === 'undefined') return null;
  
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export default {
  login,
  logout,
  forgotPassword,
  refreshToken,
  isAuthenticated,
  getCurrentUser,
};

