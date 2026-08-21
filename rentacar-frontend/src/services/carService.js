const API_BASE_URL = 'http://localhost:65034/api';

export const carService = {
  getAllCars: async (filters = {}) => {
    // Destructure the values coming from your new SearchBar
    const { startDate, endDate } = filters;

    const queryParams = new URLSearchParams();
    
    // Pass the dates to your backend if they are selected
    if (startDate) queryParams.append('startDate', startDate);
    if (endDate) queryParams.append('endDate', endDate);

    const response = await fetch(`${API_BASE_URL}/vehicles/available?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Could not synchronize database rows.');
    }

    return response.json();
  }
};