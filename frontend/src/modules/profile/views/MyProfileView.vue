<template>
  <div class="min-h-screen flex flex-col items-center">
    <div class="relative w-full">
      <ProfilePictureBanner :photos="profileBannerPictures" editable @edit="openFilePicker" />

      <div class="absolute bottom-0 translate-x-1/4 translate-y-1/2 z-10">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileSelected"
        />

        <div v-if="isLoading">Cargando...</div>
        <div v-else-if="isError">Usuario no encontrado</div>
        <ProfilePictureMedallion
          v-else
          :profile-picture-src="profilePicture"
          :editable="true"
          @edit="openFilePicker"
        />
      </div>

      <div class="absolute bottom-0 translate-x-10/9 translate-y-2/2 z-10 flex flex-col gap-2">
        <ProfileNameCard :profile-full-name="myProfile?.fullName ?? 'Unknown'" />
        <ProfileInterestsCard :profile-interests="myProfile?.interests ?? []" />
      </div>
    </div>

    <div class="w-full mt-16"></div>

    <MyProfileMenu @logout="onLogout" class="fixed top-10 right-10"> Mi perfil </MyProfileMenu>

    <LoginModal
      :open="loginModalOpen"
      @close="loginModalOpen = false"
      @switch-to-register="registerModalOpen = true"
    />

    <RegisterModal
      :open="registerModalOpen"
      @close="registerModalOpen = false"
      @switch-to-login="loginModalOpen = true"
    />
  </div>
</template>

<script setup lang="ts">
import ProfilePictureMedallion from '../components/ProfilePictureMedallion.vue';
import { computed, ref } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { getPublicProfileAction } from '../actions/get-public-profile.action.ts';
import ProfilePictureBanner from '../components/ProfilePictureBanner.vue';
import ProfileInterestsCard from '../components/ProfileInterestsCard.vue';
import ProfileNameCard from '../components/ProfileNameCard.vue';
import LoginModal from '@/modules/auth/components/LoginModal.vue';
import RegisterModal from '@/modules/auth/components/RegisterModal.vue';
import { useAuthStore } from '@/modules/auth/store/auth.store.ts';
import MyProfileMenu from '../components/MyProfileMenu.vue';
import { upsertPhotosAction } from '../actions/upsert-photos-action.ts';
import { useToast } from 'vue-toastification';
import { useRouter } from 'vue-router';

const queryClient = useQueryClient();
const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();
const idUser = computed(() => authStore.idUser);

const photoVersion = ref(0); //PARA QUE NO CACHEÉ LAS URLS DE LAS FOTOS

const {
  data: myProfile,
  isLoading,
  isError,
} = useQuery({
  queryKey: ['myProfile', idUser],
  queryFn: () => getPublicProfileAction(idUser.value),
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

const loginModalOpen = ref(false);
const registerModalOpen = ref(false);

const fileInput = ref<HTMLInputElement | null>(null);
const positionToEdit = ref<number | null>(null);

const openFilePicker = (position: number) => {
  positionToEdit.value = position;
  fileInput.value?.click();
};

const { mutate: upsertPhoto } = useMutation({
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

const onFileSelected = (event: Event) => {
  if (positionToEdit.value === null) return;

  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  upsertPhoto({ file, position: positionToEdit.value });
};

const onLogout = () => {
  authStore.logout();
  router.push('/');
};
</script>
