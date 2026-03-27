// hooks/team-d/useMeetingResources.js

import { useState, useEffect } from "react";
import { useAuthStore } from "../../store/authStore";
import { meetingApi } from "../../api/team-d/meetings";

/**
 * Hook qui charge au montage :
 *   - les sprints du projet du student (avec userStories et tasks imbriqués)
 *   - les versions de rapport du projet du student
 *
 * Expose aussi des helpers pour filtrer les userStories et tasks
 * en fonction des sélections courantes.
 */
export const useMeetingResources = () => {
  const { token } = useAuthStore();

  // ── données brutes récupérées depuis l'API ────────────────────
  const [sprints,         setSprints]         = useState([]);
  const [reportVersions,  setReportVersions]  = useState([]);

  // ── états de chargement et d'erreur ──────────────────────────
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  // ── fetch au montage ──────────────────────────────────────────
  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        // les deux appels en parallèle pour gagner du temps
        const [sprintsData, reportsData] = await Promise.all([
          meetingApi.getMySprints(token),
          meetingApi.getMyReportVersions(token),
        ]);

        setSprints(sprintsData.sprints || []);
        setReportVersions(reportsData || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  // ── helpers de filtrage ───────────────────────────────────────

  /**
   * Retourne les userStories du sprint sélectionné.
   * Si aucun sprint sélectionné → tableau vide.
   */
  const getUserStoriesForSprint = (sprintId) => {
    if (!sprintId) return [];
    const sprint = sprints.find((s) => s._id === sprintId);
    return sprint?.userStories || [];
  };

  /**
   * Retourne les tasks de la userStory sélectionnée.
   * Si aucune userStory sélectionnée → tableau vide.
   */
  const getTasksForUserStory = (sprintId, userStoryId) => {
    if (!sprintId || !userStoryId) return [];
    const stories = getUserStoriesForSprint(sprintId);
    const story = stories.find((us) => us._id === userStoryId);
    return story?.tasks || [];
  };

  return {
    sprints,
    reportVersions,
    loading,
    error,
    getUserStoriesForSprint,
    getTasksForUserStory,
  };
};