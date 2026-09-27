export interface Photo {
  position: number;
  url: string;
}

export interface PublicProfile {
  id_user: string;
  fullName: string;
  audio: string;
  interests: string[];
  photos: Photo[];
}
