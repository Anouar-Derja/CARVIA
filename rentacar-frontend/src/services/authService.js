const API_BASE_URL = 'http://localhost:65034/api';

export const authService = {
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }), 
    });

    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(data.message || data.title || responseText || 'Invalid email credentials or connection issue.');
    }

    if (data.token || data.accessToken) {
      localStorage.setItem('accessToken', data.token || data.accessToken);
    }
    if (data.refreshToken) {
      localStorage.setItem('refreshToken', data.refreshToken);
    }
    
    return data;
  },

  register: async (userData) => {
    // 🔀 FIXED: Points to /api/customers to match your CustomersController C# route
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        driverLicenceNumber: userData.driverLicenceNumber,
        password: userData.password
      }),
    });

    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = { message: responseText };
    }

    if (!response.ok) {
      let errorMsg = 'Registration failed. Please check your details.';
      if (data.message) {
        errorMsg = data.message;
      } else if (data.errors) {
        const firstKey = Object.keys(data.errors)[0];
        if (firstKey && data.errors[firstKey][0]) {
          errorMsg = data.errors[firstKey][0];
        }
      } else if (responseText) {
        errorMsg = responseText;
      }
      throw new Error(errorMsg);
    }

    return data;
  },

  forgotPassword: async (email) => {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error('Could not process password reset request.');
    }

    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }
};