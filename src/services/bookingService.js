import { API } from './api';

const handleError = (error) => {
  const message = error?.response?.data?.message || error.message || 'API request failed';
  const e = new Error(message);
  e.status = error?.response?.status;
  throw e;
};

const getAuthHeaders = (token) => {
  if (!token) {
    return {};
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

// Property Bookings (existing endpoints)
export const createBooking = async (bookingData, token) => {
  try {
    const response = await API.post('/bookings', bookingData, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getMyBookings = async (token, status) => {
  try {
    const response = await API.get('/bookings/my-bookings', {
      headers: getAuthHeaders(token),
      params: status ? { status } : undefined,
    });

    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getBookingById = async (bookingId, token) => {
  try {
    const response = await API.get(`/bookings/${bookingId}`, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const cancelBooking = async (bookingId, token) => {
  try {
    const response = await API.delete(`/bookings/${bookingId}`, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getIncomingRequests = async (token) => {
  try {
    const response = await API.get('/bookings/requests', { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const acceptBooking = async (bookingId, token) => {
  try {
    const response = await API.patch(`/bookings/${bookingId}/accept`, {}, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const rejectBooking = async (bookingId, token) => {
  try {
    const response = await API.patch(`/bookings/${bookingId}/reject`, {}, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const respondToRequest = async (bookingId, action, token) => {
  try {
    const response = await API.post(`/bookings/${bookingId}/respond`, { action }, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Product Rental Bookings (new endpoints)
export const createRentalBooking = async (bookingData) => {
  try {
    const response = await API.post('/bookings/create', bookingData);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const createPaymentOrder = async (bookingData, token) => {
  try {
    const response = await API.post('/payment/create-order', bookingData, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const verifyPayment = async (paymentData, token) => {
  try {
    const response = await API.post('/payment/verify', paymentData, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getRentalBooking = async (bookingId, token) => {
  try {
    const response = await API.get(`/bookings/${bookingId}`, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getUserRentalBookings = async (token) => {
  try {
    const response = await API.get('/bookings', { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const getOwnerBookings = async (token) => {
  try {
    const response = await API.get('/bookings/owner', { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const cancelRentalBooking = async (bookingId, token) => {
  try {
    const response = await API.delete(`/bookings/${bookingId}/cancel`, { headers: getAuthHeaders(token) });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

