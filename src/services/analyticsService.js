import axiosInstance from '@/lib/axios';

/**
 * Analytics Service - Handles analytics API calls
 */

/**
 * Get dashboard overview data
 * @param {string} fromDate - Start date (YYYY-MM-DD)
 * @param {string} toDate - End date (YYYY-MM-DD)
 * @returns {Promise<Array>} Overview metrics data
 */
export const getOverview = async (fromDate, toDate) => {
  const response = await axiosInstance.get('/admin/analytics/overview', {
    params: { fromDate, toDate },
  });
  return response.data.data;
};

/**
 * Get date range for past N days
 * @param {number} days - Number of days
 * @returns {Object} { fromDate, toDate }
 */
export const getDateRange = (days) => {
  const toDate = new Date();
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);

  return {
    fromDate: fromDate.toISOString().split('T')[0],
    toDate: toDate.toISOString().split('T')[0],
  };
};

export default {
  getOverview,
  getDateRange,
};
