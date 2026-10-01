import { murmuriApi } from '@/api/murmuriApi';
import type {
  Photo,
  PublicProfile,
} from '@murmuriWebApp/shared/src/interfaces/public-profile.interface';
import { isAxiosError } from 'axios';

export const upsertPhotosAction = async (position: number, file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('photo', file);
  formData.append('position', String(position));

  try {
    const { data } = await murmuriApi.patch<Photo>(`/photos`, formData);
    return data.url;
  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data?.message ?? 'Error desconocido');
    }
    throw error;
  }
};
