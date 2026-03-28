import { create } from "zustand";
import { fetchCurrentUser } from "../api/auth";

const TOKEN_KEY = "token";

const storedToken = localStorage.getItem(TOKEN_KEY);

export const useAuthStore = create((set) => ({
  token: storedToken || null,
  user: null,
  /** false until bootstrap finishes when a token exists; true immediately if no token */
  authReady: !storedToken,

  /** Call once on app load: drops legacy `user` from localStorage, hydrates user from API if token exists */
  bootstrap: async () => {
    localStorage.removeItem("user");

    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      set({ token: null, user: null, authReady: true });
      return;
    }

    set({ token, authReady: false });
    try {
      const user = await fetchCurrentUser(token);
      set({ user, authReady: true });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      set({ token: null, user: null, authReady: true });
    }
  },

  setAuth: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    set({ token, user, authReady: true });
  },

  updatePhoto: (profilePhoto) => {
    set((state) => {
      if (!state.user) return {};
      return { user: { ...state.user, profilePhoto } };
    });
  },

  /** Merge partial fields into session user (e.g. after PATCH /users/me). */
  updateUser: (partial) => {
    set((state) => {
      if (!state.user) return {};
      return { user: { ...state.user, ...partial } };
    });
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("user");
    set({ token: null, user: null, authReady: true });
  },
}));
