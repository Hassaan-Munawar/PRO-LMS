import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession(session) {
        const accessToken = session?.tokens?.accessToken || null;
        const refreshToken = session?.tokens?.refreshToken || null;

        if (accessToken) {
          window.localStorage.setItem("prolms_access_token", accessToken);
        }
        if (refreshToken) {
          window.localStorage.setItem("prolms_refresh_token", refreshToken);
        }

        set((state) => ({
          user: session?.user ?? state.user,
          accessToken,
          refreshToken: refreshToken ?? state.refreshToken
        }));
      },
      setUser(user) {
        set({ user });
      },
      clearSession() {
        window.localStorage.removeItem("prolms_access_token");
        window.localStorage.removeItem("prolms_refresh_token");
        set({ user: null, accessToken: null, refreshToken: null });
      }
    }),
    {
      name: "prolms_auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken
      })
    }
  )
);
