// hooks/team-d/useMeetings.js

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "../../store/authStore";
import { meetingApi } from "../../api/team-d/meetings";
import { ROLES } from "../../constants";

export const useMeetings = (projectId = null) => {
  // remarque 
  // ── authStore ──────────────────────────────────────────────────
  // On récupère token ET user pour savoir le rôle
  // user.role détermine quel endpoint GET on appelle
  const { token, user } = useAuthStore();

  // ── état local ────────────────────────────────────────────────
  const [meetings, setMeetings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");

  // ── fetch principal ───────────────────────────────────────────
  // useCallback : la fonction n'est recréée que si token, user.role
  // ou projectId changent → évite la boucle infinie dans useEffect
  const fetchMeetings = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      let data;

      if (user?.role === ROLES.ACADEMIC) {
        // supervisor → a besoin du projectId en paramètre
        // Si projectId n'est pas fourni, on ne peut pas fetcher
        if (!projectId) {
          setMeetings([]);
          return;
        }
        data = await meetingApi.getByProject(projectId, token);
      } else {
        // student → my-meetings (pas besoin de projectId)
        data = await meetingApi.getMyMeetings(token);
      }

      setMeetings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      // finally s'exécute toujours, même si catch est déclenché
      // garantit que loading repasse à false dans tous les cas
      setLoading(false);
    }
  }, [token, user?.role, projectId]);

  // ── effet au montage ──────────────────────────────────────────
  // Se déclenche une fois au montage, puis si fetchMeetings change
  // (ce qui n'arrive que si token / role / projectId changent)
  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  // ── actions ───────────────────────────────────────────────────
  // Chaque action :
  //   1. appelle l'API
  //   2. met à jour le state localement (pas de refetch inutile)
  //   3. lance une Error si l'API échoue (le composant la catch)

const createMeeting = async (form) => {
  const newMeeting = await meetingApi.create(form, token);
  console.log("Created meeting:", newMeeting);
  // le backend retourne les ids bruts → on refetch le meeting
  // complet pour avoir les champs peuplés (sprintId, userStoryId, etc.)
  const populated = await meetingApi.getById(newMeeting._id, token);
  setMeetings((prev) => [populated, ...prev]);
};

const updateMeeting = async (id, form) => {
  await meetingApi.update(id, form, token);
  // même raison : on refetch pour avoir les champs peuplés
  const populated = await meetingApi.getById(id, token);
  setMeetings((prev) =>
    prev.map((m) => (m._id === id ? populated : m))
  );
};

  const completeMeeting = async (id, summary) => {
    // summary = string du compte-rendu (min 10 chars)
    const updated = await meetingApi.complete(
      id,
      { meetingSummary: summary },
      token
    );
    setMeetings((prev) =>
      prev.map((m) => (m._id === id ? updated : m))
    );
  };

  const deleteMeeting = async (id) => {
    await meetingApi.remove(id, token);
    // remove ne retourne pas de model → on filtre directement
    setMeetings((prev) => prev.filter((m) => m._id !== id));
  };

  // ── retour du hook ────────────────────────────────────────────
  // On expose tout ce dont les composants ont besoin
  return {
    meetings,
    loading,
    error,
    createMeeting,
    updateMeeting,
    completeMeeting,
    deleteMeeting,
    refetch: fetchMeetings,
    isStudent:    user?.role === ROLES.STUDENT,
    isSupervisor: user?.role === ROLES.ACADEMIC,
  };
};