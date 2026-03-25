import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "../../store/authStore";
import { userStoryApi } from "../../api/team-b/userstories";

export const useUserStories = (sprintId) => {
  const { token } = useAuthStore();

  const [userStories, setUserStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUserStories = useCallback(async () => {
    if (!sprintId || !token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await userStoryApi.getBySprint(sprintId, token);
      setUserStories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sprintId, token]);

  useEffect(() => {
    fetchUserStories();
  }, [fetchUserStories]);

  const createUserStory = async (form) => {
    const created = await userStoryApi.create({ ...form, sprintId }, token);
    setUserStories((prev) => [...prev, created]);
  };

  const updateUserStory = async (id, form) => {
    const original = userStories.find((s) => s._id === id);

    // Only send changed fields, to avoid overwriting optional fields with blanks
    const changes = Object.fromEntries(
      Object.entries(form).filter(([key, value]) => {
        if (value === "" || value === null || value === undefined) return false;

        const originalValue = original?.[key]?.split?.("T")[0] ?? original?.[key];
        return value !== originalValue;
      })
    );

    if (Object.keys(changes).length === 0) return;

    const updated = await userStoryApi.update(id, changes, token);
    setUserStories((prev) => prev.map((s) => (s._id === id ? updated : s)));
  };

  const deleteUserStory = async (id) => {
    await userStoryApi.delete(id, token);
    setUserStories((prev) => prev.filter((s) => s._id !== id));
  };

  return { userStories, loading, error, createUserStory, updateUserStory, deleteUserStory };
};

