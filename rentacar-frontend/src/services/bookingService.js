import { secureRequest } from "./api";

const API_URL = "http://localhost:65034/api";

export const updateBookingStatus = async (bookingId, status) => {
  const response = await secureRequest(
    `${API_URL}/bookings/${bookingId}/status`,
    {
      method: "PUT",
      body: JSON.stringify({ status }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to update booking status");
  }

  return await response.json();
};

export const updateBooking = async (bookingId, bookingData) => {
  const response = await secureRequest(
    `${API_URL}/bookings/${bookingId}`,
    {
      method: "PUT",
      body: JSON.stringify(bookingData),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to update booking");
  }

  return await response.json();
};
