import Cookies from 'js-cookie';
const API_URL = 'http://localhost:3000';


export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
   const token = localStorage.getItem('token') || Cookies.get('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  
  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  
  return res;
};