import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { AuthStatus } from '../interfaces/auth-status.enum';
import { loginAction } from '../actions/login.action';
import { useLocalStorage } from '@vueuse/core';
import { registerAction } from '../actions/register.action';
import { checkAuthAction } from '../actions/check-auth.action';
import { useSocket } from '@/modules/common/composables/useSocket';
import { queryClient } from '@/api/queryClient';

export const useAuthStore = defineStore('auth', () => {
  const authStatus = ref(AuthStatus.Checking);
  const idUser = ref('');
  const token = ref(useLocalStorage('token', ''));

  const { connect, disconnect } = useSocket();

  const logout = () => {
    authStatus.value = AuthStatus.Unauthenticated;
    idUser.value = '';
    token.value = '';

    disconnect();
    // Evita que el siguiente usuario vea datos cacheados del anterior.
    queryClient.clear();
    return false;
  };
  const login = async (email: string, password: string) => {
    try {
      const loginResp = await loginAction(email, password);
      if (!loginResp.ok) {
        logout();
        return false;
      }
      idUser.value = loginResp.idUser;
      token.value = loginResp.token;
      authStatus.value = AuthStatus.Authenticated;

      connect(token.value);
      return true;
    } catch {
      return logout();
    }
  };

  const register = async (email: string, name: string, password: string) => {
    try {
      const registerResp = await registerAction(email, name, password);
      if (!registerResp.ok) {
        logout();
        return false;
      }
      idUser.value = registerResp.idUser;
      token.value = registerResp.token;
      authStatus.value = AuthStatus.Authenticated;

      connect(token.value);

      return true;
    } catch {
      return logout();
    }
  };

  const checkAuthStatus = async (): Promise<boolean> => {
    try {
      const statusResp = await checkAuthAction();
      if (!statusResp.ok) {
        logout();
        return false;
      }
      idUser.value = statusResp.idUser;
      token.value = statusResp.token;
      authStatus.value = AuthStatus.Authenticated;
      connect(token.value);

      return true;
    } catch {
      logout();
      return false;
    }
  };

  return {
    idUser,
    token,
    authStatus,

    //Getters
    isChecking: computed(() => authStatus.value === AuthStatus.Checking),
    isAuthenticated: computed(() => authStatus.value === AuthStatus.Authenticated),

    //Actions
    login,
    logout,
    register,
    checkAuthStatus,
  };
});
