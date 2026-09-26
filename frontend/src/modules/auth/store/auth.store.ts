import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { AuthStatus } from '../interfaces/auth-status.enum';
import { loginAction } from '../actions/login.action';
import { useLocalStorage } from '@vueuse/core';
import { registerAction } from '../actions/register.action';

export const useAuthStore = defineStore('auth', () => {
  const authStatus = ref(AuthStatus.Checking);
  const idUser = ref('');
  const token = ref(useLocalStorage('token', ''));

  const logout = () => {
    authStatus.value = AuthStatus.Unauthenticated;
    idUser.value = '';
    token.value = '';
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
      return true;
    } catch (error) {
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
      return true;
    } catch (error) {
      return logout();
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
    register,
  };
});
