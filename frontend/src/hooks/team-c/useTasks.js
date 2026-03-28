import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "../../store/authStore";
import { taskApi } from "../../api/team-c/tasks";

export const useTasks = (userStoryId) => {
  const { token } = useAuthStore();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    if (!userStoryId || !token) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await taskApi.getByUserStory(userStoryId, token);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userStoryId, token]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (form) => {
    const created = await taskApi.create(form, token);
    setTasks((prev) => [...prev, created]);
    return created;
  };

  const updateTask = async (taskId, form) => {
    const original = tasks.find((t) => t._id === taskId);

    const changes = Object.fromEntries(
      Object.entries(form).filter(([key, value]) => {
        if (value === "" || value === null || value === undefined) return false;

        const originalValue =
          original?.[key]?.split?.("T")?.[0] ?? original?.[key];

        return value !== originalValue;
      })
    );

    if (Object.keys(changes).length === 0) return original;

    const updated = await taskApi.update(taskId, changes, token);
    setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
    return updated;
  };

  const deleteTask = async (taskId) => {
    await taskApi.delete(taskId, token);
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  const changeTaskStatus = async (taskId, body) => {
    const updated = await taskApi.changeStatus(taskId, body, token);
    setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
    return updated;
  };

  const getTaskHistory = async (taskId) => {
    return taskApi.getHistory(taskId, token);
  };

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    changeTaskStatus,
    getTaskHistory,
    refetch: fetchTasks,
  };
};