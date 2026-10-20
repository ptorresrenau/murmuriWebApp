import type { PhotoResponse } from "./photo-response.interface";

export interface PublicProfile {
  id_user: string;
  fullName: string;
  interests: string[];
  photos: PhotoResponse[];
}
