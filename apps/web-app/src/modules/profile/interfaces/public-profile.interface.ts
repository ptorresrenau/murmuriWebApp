export interface PublicProfile {
  id_user: string;
  fullName: string;
  audio: string;
  interests: string[];
  photos: { position: number; url: string }[];
}
