export const fetchWithAuth = async (url, options = {}) => {
  const token = JSON.parse(localStorage.getItem('pcb_auth_user'))?.token;
  
  const headers = {
    ...options.headers,
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  const response = await fetch(url, { ...options, headers });
  
  // Optional: Handle 401 Unauthorized globally here if needed
  
  return response;
};
