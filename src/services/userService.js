import { API } from './api';

export const setTrustedStatus = async (userId, trusted, token) => {
  try {
    const response = await API.put(`/users/${userId}/trusted`, { trusted }, { headers: { Authorization: `Bearer ${token}` } });
    return response.data;
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Failed to update trusted status';
    const e = new Error(message);
    e.status = error?.response?.status;
    throw e;
  }
};
