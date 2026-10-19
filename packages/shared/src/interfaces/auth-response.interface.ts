import type { Photo } from "./photo.interface";

export interface AuthResponse {
  id_user: string;
  email: string;
  fullName: string;
  interests: string[];
  photos: Photo[];
  token: string;
}
