import type { PhotoResponse } from "./photo-response.interface";

export interface AuthResponse {
  id_user: string;
  email: string;
  fullName: string;
  interests: string[];
  photos: PhotoResponse[];
  token: string;
}
