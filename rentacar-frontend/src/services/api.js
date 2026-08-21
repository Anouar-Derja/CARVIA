export const secureRequest = async (url, options = {}) => {
  let accessToken = localStorage.getItem('accessToken');

  options.headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    'Authorization': `Bearer ${accessToken || ''}`
  };

  try {
    let response = await fetch(url, options);

    // If the server returns 401 Unauthorized because the token died naturally
    if (response.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      
      // 🛡️ CRUCIAL CHECK: If there is NO refresh token, it means the user logged out manually.
      // Do NOT attempt a refresh. Go straight to login.
      if (!refreshToken) {
        window.location.href = '/login';
        return response;
      }

      console.log("Access token dead from staying on the web app. Rotating automatically...");
      const refreshedSuccessfully = await attemptTokenRefresh(refreshToken, accessToken);
      
      if (refreshedSuccessfully) {
        let newAccessToken = localStorage.getItem('accessToken');
        options.headers['Authorization'] = `Bearer ${newAccessToken}`;
        return await fetch(url, options); // Retry request with fresh session parameters
      } else {
        // Both tokens are dead/expired from long inactivity, force clean login state
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }

    return response;
  } catch (error) {
    console.error("Pipeline communication failure:", error);
    throw error;
  }
};

const attemptTokenRefresh = async (refreshToken, accessToken) => {
    try {
        const response = await fetch("http://localhost:65034/api/auth/refresh", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                accessToken,
                refreshToken
            })
        });

        if (!response.ok)
            return false;

        const data = await response.json();

        localStorage.setItem("accessToken", data.token);
        localStorage.setItem("refreshToken", data.refreshToken);

        return true;
    }
    catch (err) {
        console.error(err);
        return false;
    }
};