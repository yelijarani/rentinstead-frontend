import { API } from './api';
import { triggerAdminDashboardRefresh } from '../utils/adminRefresh';

export const fetchProperties = async (category) => {
  try {
    const params = category ? { category } : undefined;
    const response = await API.get('/properties', { params });
    return response.data;
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Failed to fetch properties';
    throw new Error(message);
  }
};

export const fetchMyProperties = async (token) => {
  try {
    const response = await API.get('/properties/my', { headers: { Authorization: `Bearer ${token}` } });
    return response.data;
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Failed to fetch properties';
    throw new Error(message);
  }
};

export const createPropertyListing = async (formData, token) => {
  try {
    const response = await API.post('/properties', formData, { headers: { Authorization: `Bearer ${token}` } });
    triggerAdminDashboardRefresh();
    return response.data;
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Failed to create listing';
    throw new Error(message);
  }
};
