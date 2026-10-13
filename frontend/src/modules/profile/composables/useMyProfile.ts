import { computed, ref } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { getPublicProfileAction } from '../actions/get-public-profile.action.ts';
import { upsertPhotosAction } from '../actions/upsert-photos-action.ts';
import { useToast } from 'vue-toastification';
import { useRouter } from 'vue-router';
import { updateFullNameAction } from '../actions/update-fullname.action.ts';
import { addInterestAction } from '../actions/add-interest.action.ts';
import { removeInterestAction } from '../actions/remove-interest.action.ts';

export function useMyProfile(idUser: string) {
  const queryClient = useQueryClient();

  const toast = useToast();

  const positionToEdit = ref<number | null>(null);
  const photoVersion = ref(0); //PARA QUE NO CACHEÉ LAS URLS DE LAS FOTOS

  const {
    data: myProfile,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['myProfile', idUser],
    queryFn: () => getPublicProfileAction(idUser),
  });

  const profilePicture = computed(() => {
    const url = myProfile.value?.photos.find((p) => p.position === 0)?.url;
    return url ? `${url}?t=${photoVersion.value}` : undefined;
  });

  const profileBannerPictures = computed(() =>
    (myProfile.value?.photos.filter((p) => p.position > 0) ?? []).map((p) => ({
      ...p,
      url: `${p.url}?v=${photoVersion.value}`,
    })),
  );

  const { mutate: upsertPhoto, isPending: isUploadingPhoto } = useMutation({
    mutationFn: ({ file, position }: { file: File; position: number }) =>
      upsertPhotosAction(position, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile', idUser] });
      photoVersion.value++;
      positionToEdit.value = null;
      toast.success('Foto actualizada correctamente');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutate: updateFullName } = useMutation({
    mutationFn: (newName: string) => updateFullNameAction(newName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile', idUser] });
      toast.success('Nombre actualizado correctamente');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const onFileSelected = (event: Event) => {
    if (positionToEdit.value === null) return;

    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    upsertPhoto({ file, position: positionToEdit.value });
  };

  const saveInterests = async (newInterests: string[]) => {
    const currentInterests = myProfile.value?.interests ?? [];

    const added = newInterests.filter((i) => !currentInterests.includes(i));
    const removed = currentInterests.filter((i) => !newInterests.includes(i));

    // Ahora llamas a tus acciones ya existentes
    for (const interest of added) {
      await addInterestAction(interest);
    }
    for (const interest of removed) {
      await removeInterestAction(interest);
    }

    // Refrescas la query para asegurar consistencia
    queryClient.invalidateQueries({ queryKey: ['myProfile', idUser] });
  };
  return {
    myProfile,
    isLoading,
    isError,
    profilePicture,
    profileBannerPictures,
    positionToEdit,
    isUploadingPhoto,
    onFileSelected,
    upsertPhoto,
    updateFullName,
    saveInterests,
  };
}
