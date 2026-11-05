import axios, { isAxiosError } from 'axios';

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler) => {
  unauthorizedHandler = handler;
};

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

murmuriApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      // Un 401 al hacer login/registro solo significa credenciales incorrectas:
      // no debe cerrar una sesión que ni siquiera existe todavía.
      const url = error.config?.url ?? '';
      const isCredentialRequest = url.includes('/auth/login') || url.includes('/auth/register');

      if (!isCredentialRequest) {
        localStorage.removeItem('token');
        unauthorizedHandler?.();
      }
    }

    return Promise.reject(error);
  },
);

export { murmuriApi };
