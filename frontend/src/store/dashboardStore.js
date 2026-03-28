import { create } from "zustand";
import {
  fetchProjects,
  fetchOverview,
  fetchJournal,
  fetchTimeline,
} from "../api/dashboard";
import { useAuthStore } from "./authStore";

function extractErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return error?.message || "Une erreur est survenue";
  return (
    data.message ||
    data.error?.message ||
    error.message ||
    "Une erreur est survenue"
  );
}

const DEFAULT_JOURNAL_FILTERS = [
  "status_change",
  "meeting",
  "validation",
  "report",
];

export const useDashboardStore = create((set, get) => ({
  projects: [],
  selectedProject: null,
  overview: null,
  loading: false,
  error: "",

  journal: [],
  journalLoading: false,
  journalError: null,
  journalFilters: [...DEFAULT_JOURNAL_FILTERS],
  journalMonth: null,
  journalYear: null,

  loadProjects: async () => {
    set({ loading: true, error: "" });
    try {
      const { projects: list = [] } = await fetchProjects();
      set({ projects: list });

      const role = useAuthStore.getState().user?.role;

      if (role === "student") {
        if (list[0]) {
          await get().selectProject(list[0]._id);
        } else {
          set({
            selectedProject: null,
            overview: null,
            journal: [],
            journalError: null,
            loading: false,
          });
        }
        return;
      }

      if (
        role === "academic_supervisor" ||
        role === "company_supervisor"
      ) {
        set({
          selectedProject: null,
          overview: null,
          journal: [],
          journalError: null,
          loading: false,
        });
        return;
      }

      set({
        selectedProject: null,
        overview: null,
        journal: [],
        journalError: null,
        loading: false,
      });
    } catch (e) {
      set({
        projects: [],
        selectedProject: null,
        overview: null,
        journal: [],
        journalError: null,
        loading: false,
        error: extractErrorMessage(e),
      });
    }
  },

  loadJournal: async (projectId, { month, year } = {}) => {
    if (projectId == null || projectId === "") {
      set({ journalLoading: false, journalError: null });
      return;
    }

    set({ journalLoading: true, journalError: null });
    try {
      const query = {};
      if (month != null && month !== "") query.month = month;
      if (year != null && year !== "") query.year = year;

      const data = await fetchTimeline(projectId, query);
      set({
        journal: Array.isArray(data?.journal) ? data.journal : [],
        journalLoading: false,
        journalError: null,
      });
    } catch (e) {
      set({
        journal: [],
        journalLoading: false,
        journalError: extractErrorMessage(e),
      });
    }
  },

  setJournalFilters: (filters) =>
    set({
      journalFilters: Array.isArray(filters) ? filters : [],
    }),

  setJournalPeriod: (month, year) => {
    let m =
      month == null || month === "" ? null : Number(month);
    let y =
      year == null || year === "" ? null : Number(year);
    if (m != null && Number.isNaN(m)) m = null;
    if (y != null && Number.isNaN(y)) y = null;
    if (m != null && y == null) {
      y = new Date().getFullYear();
    }

    set({ journalMonth: m, journalYear: y });

    const proj = get().selectedProject;
    if (proj?._id) {
      get().loadJournal(proj._id, {
        month: m ?? undefined,
        year: y ?? undefined,
      });
    }
  },

  selectProject: async (projectId) => {
    if (projectId == null || projectId === "") {
      set({
        selectedProject: null,
        overview: null,
        journal: [],
        journalLoading: false,
        journalError: null,
      });
      return;
    }

    const { projects } = get();
    const selected = projects.find(
      (p) => String(p._id) === String(projectId)
    );

    if (!selected) {
      set({
        error: "Projet introuvable",
        selectedProject: null,
        overview: null,
        journal: [],
        journalError: null,
        loading: false,
      });
      return;
    }

    set({ loading: true, error: "" });
    try {
      const overview = await fetchOverview(projectId);
      let journal = [];
      let journalError = null;
      try {
        const jData = await fetchJournal({ projectId });
        journal = Array.isArray(jData?.journal) ? jData.journal : [];
      } catch (je) {
        journalError = extractErrorMessage(je);
        journal = [];
      }
      set({
        selectedProject: selected,
        overview,
        journal,
        journalError,
        loading: false,
        error: "",
      });
    } catch (e) {
      set({
        selectedProject: selected,
        overview: null,
        journal: [],
        journalError: null,
        loading: false,
        error: extractErrorMessage(e),
      });
    }
  },

  loadDashboard: async () => {
    const role = useAuthStore.getState().user?.role;

    if (role === "student") {
      await get().loadProjects();
      return;
    }

    if (role === "academic_supervisor" || role === "company_supervisor") {
      await get().loadProjects();
      return;
    }

    await get().loadProjects();
  },

  refresh: () => get().loadDashboard(),
}));
