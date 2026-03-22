import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "../store/authStore";
import { projectApi } from "../api/projects";

export const useProjects = () => {
  const { token } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProjects = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await projectApi.getAll(token);
      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const createProject = async (form) => {
    const newProject = await projectApi.create(form, token);
    setProjects((prev) => [...prev, newProject]);
  };

  const deleteProject = async (id) => {
    await projectApi.delete(id, token);
    setProjects((prev) => prev.filter((p) => p._id !== id));
  };

  return { projects, loading, error, createProject, deleteProject, refetch: fetchProjects };
};