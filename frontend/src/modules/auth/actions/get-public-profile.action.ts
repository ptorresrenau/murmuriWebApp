import { murmuriApi } from '@/api/murmuriApi';
import type { PublicProfile } from '../interfaces/public-profile.interface';

export const getPublicProfileAction = async (userId: string) => {
  try {
    const { data } = await murmuriApi.get<PublicProfile>(`/auth/public/${userId}`);
    return data;
  } catch (error) {
    console.log(error);
    throw new Error('Error getting public profile');
  }
};
