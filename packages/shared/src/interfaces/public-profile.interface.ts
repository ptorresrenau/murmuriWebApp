import type { Photo } from "./photo.interface";

export interface PublicProfile {
  id_user: string;
  fullName: string;
  interests: string[];
  photos: Photo[];
}
