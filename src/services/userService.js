import axiosInstance from '@/lib/axios';

/**
 * Get users list with pagination and filters
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {string} status - Filter by status (optional)
 * @param {string} search - Search term (optional)
 * @returns {Promise<Object>} Users data and pagination info
 */

export const getUsers = async (page = 1, limit = 20, status = '', search = '') => {
  const params = {
    page,
    limit,
  };

  if (status && status !== 'All') {
    params.status = status.toLowerCase();
  }

  if (search) {
    params.search = search;
  }

  const response = await axiosInstance.get('/admin/analytics/users', { params });
  return response.data;
};

/**
 * Get user details by ID
 * @param {string} id - User ID
 * @returns {Promise<Object>} User profile data
 */
export const getUserById = async (id) => {
  const response = await axiosInstance.get(`/admin/analytics/users/${id}`);
  return response.data;
};

export const getUserMatches = async (id, page = 1, limit = 20, status = '', search = '', activity = '') => {
  const params = { page, limit };
  if (status) params.status = status;
  if (search) params.search = search;
  if (activity) params.activity = activity;
  
  const response = await axiosInstance.get(`/admin/analytics/users/${id}/matches`, {
    params
  });
  return response.data;
};

const userService = {
  getUsers,
  getUserById,
  getUserMatches
};

export default userService;
