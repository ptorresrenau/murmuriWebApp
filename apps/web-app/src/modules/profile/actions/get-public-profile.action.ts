import { murmuriApi } from '@/api/murmuriApi';
import type { PublicProfile } from '@murmuriWebApp/shared';
import { isAxiosError } from 'axios';

export const getPublicProfileAction = async (userId: string): Promise<PublicProfile> => {
  try {
    const { data } = await murmuriApi.get<PublicProfile>(`/auth/public/${userId}`);
    return data;
  } catch (error) {
    if (isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw new Error(error.response?.data?.message ?? 'No se pudo cargar el perfil');
    }
    throw error;
  }
};
