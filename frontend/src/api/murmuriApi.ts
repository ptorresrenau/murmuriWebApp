import axios from 'axios';

const murmuriApi = axios.create({
  baseURL: import.meta.env.VITE_MURMURI_API_URL,
});

//Interceptors
murmuriApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export { murmuriApi };
