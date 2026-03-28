import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useProjects } from "./useProjects";
import { sprintApi } from "../api/sprints";

export const useSprints = () => {
  const { projectId } = useParams();
  const navigate      = useNavigate();
  const { token, user } = useAuthStore();
  const role = user?.role; // "student" | "academic_supervisor" | "company_supervisor"

  // Pour student sans projectId → auto-redirect vers son projet
  const { projects, loading: projectsLoading } = useProjects();
  useEffect(() => {
    if (role !== "student") return;   // supervisors: pas de redirect auto
    if (projectId)          return;   // déjà sur /projects/:id/sprints
    if (projectsLoading)    return;
    if (projects?.length > 0) {
      navigate(`/projects/${projects[0]._id}/sprints`, { replace: true });
    }
  }, [role, projectId, projects, projectsLoading, navigate]);

  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  const fetchSprints = useCallback(async () => {
    if (!projectId || !token) { setSprints([]); setLoading(false); return; }
    try {
      setLoading(true);
      setError("");
      const data = await sprintApi.getByProject(projectId, token);
      setSprints(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [projectId, token]);

  useEffect(() => { fetchSprints(); }, [fetchSprints]);

  const createSprint = async (form) => {
    const newSprint = await sprintApi.create({ ...form, projectId }, token);
    setSprints((prev) => [...prev, newSprint]);
  };

  const updateSprint = async (id, form) => {
    const updated = await sprintApi.update(id, form, token);
    setSprints((prev) => prev.map((s) => (s._id === id ? updated : s)));
  };

  const deleteSprint = async (id) => {
    await sprintApi.delete(id, token);
    setSprints((prev) => prev.filter((s) => s._id !== id));
  };

  return {
    projectId,
    role,
    sprints,
    loading,
    error,
    projectsLoading,
    hasProject: projects?.length > 0,
    createSprint,
    updateSprint,
    deleteSprint,
    refetch: fetchSprints,
  };
};