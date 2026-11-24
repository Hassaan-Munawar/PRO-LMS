import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setSession(session) {
        const accessToken = session?.tokens?.accessToken || null;

        if (accessToken) {
          window.localStorage.setItem("prolms_access_token", accessToken);
        }

        set({
          user: session?.user || null,
          accessToken
        });
      },
      setUser(user) {
        set({ user });
      },
      clearSession() {
        window.localStorage.removeItem("prolms_access_token");
        set({ user: null, accessToken: null });
      }
    }),
    {
      name: "prolms_auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken
      })
    }
  )
);
