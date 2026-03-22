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
    const updated = await sprintApi.update(id, form, token);
    setSprints((prev) => prev.map((s) => s._id === id ? updated : s));
  };

  const deleteSprint = async (id) => {
    await sprintApi.delete(id, token);
    setSprints((prev) => prev.filter((s) => s._id !== id));
  };

  return { sprints, loading, error, createSprint, updateSprint, deleteSprint };
};