import { create } from "zustand";
import {
  fetchMyProjects,
  fetchAllUsers,
  createProject as createProjectApi,
  updateProject as updateProjectApi,
  deleteProject as deleteProjectApi,
} from "../api/projects";

function errorMessage(error) {
  if (error == null) return "Une erreur est survenue";
  return error.message || String(error);
}

export const useProjectStore = create((set) => ({
  projects: [],
  users: [],
  loading: false,
  error: null,

  loadProjects: async () => {
    set({ loading: true, error: null });
    try {
      const models = await fetchMyProjects();
      set({ projects: models, loading: false, error: null });
    } catch (e) {
      set({
        projects: [],
        loading: false,
        error: errorMessage(e),
      });
    }
  },

  loadUsers: async (params) => {
    try {
      const model = await fetchAllUsers(params);
      set({ users: model });
    } catch (e) {
      set({ error: errorMessage(e) });
    }
  },

  createProject: async (data) => {
    set({ loading: true, error: null });
    try {
      await createProjectApi(data);
      const models = await fetchMyProjects();
      set({ projects: models, loading: false, error: null });
    } catch (e) {
      set({ loading: false, error: errorMessage(e) });
    }
  },

  updateProject: async (id, data) => {
    set({ loading: true, error: null });
    try {
      await updateProjectApi(id, data);
      const models = await fetchMyProjects();
      set({ projects: models, loading: false, error: null });
    } catch (e) {
      set({ loading: false, error: errorMessage(e) });
    }
  },

  deleteProject: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteProjectApi(id);
      const models = await fetchMyProjects();
      set({ projects: models, loading: false, error: null });
    } catch (e) {
      set({ loading: false, error: errorMessage(e) });
    }
  },
}));
