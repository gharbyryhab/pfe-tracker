import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "../store/authStore";
import { sprintApi } from "../api/sprints";

export const useSprints = (projectId) => {
  const { token } = useAuthStore();
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSprints = useCallback(async () => {
    if (!projectId || !token) { setLoading(false); return; }
    try {
      setLoading(true);
      const data = await sprintApi.getByProject(projectId, token);
      setSprints(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [projectId, token]);

  useEffect(() => {
    fetchSprints();
  }, [fetchSprints]);

  const createSprint = async (form) => {
    const newSprint = await sprintApi.create({ ...form, projectId }, token);
    setSprints((prev) => [...prev, newSprint]);
  };

  const updateSprint = async (id, form) => {
  // Trouver le sprint original
  const original = sprints.find((s) => s._id === id);
  
  // N'envoyer que les champs qui ont changé et non vides
  const changes = Object.fromEntries(
    Object.entries(form).filter(([key, value]) => {
      if (value === "" || value === null || value === undefined) return false;
      // Comparer avec la valeur originale
      const originalValue = original?.[key]?.split?.("T")[0] ?? original?.[key];
      return value !== originalValue;
    })
  );

  // S'il n'y a aucun changement
  if (Object.keys(changes).length === 0) return;

  const updated = await sprintApi.update(id, changes, token);
  setSprints((prev) => prev.map((s) => s._id === id ? updated : s));
};

  const deleteSprint = async (id) => {
    await sprintApi.delete(id, token);
    setSprints((prev) => prev.filter((s) => s._id !== id));
  };

  return { sprints, loading, error, createSprint, updateSprint, deleteSprint };
};