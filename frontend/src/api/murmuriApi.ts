import axios from 'axios';

const murmuriApi = axios.create({
  baseURL: import.meta.env.MURMURI_API_URL,
});

//Interceptors
console.log(import.meta.env);
export { murmuriApi };
