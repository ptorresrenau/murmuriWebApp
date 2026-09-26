import axios from 'axios';

const murmuriApi = axios.create({
  baseURL: import.meta.env.VITE_MURMURI_API_URL,
});

//Interceptors

export { murmuriApi };
