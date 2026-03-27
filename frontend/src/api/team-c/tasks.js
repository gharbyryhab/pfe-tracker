import { BASE_URL } from "../../constants";

function extractErrorMessage(data, fallback = "Task request failed") {
  if (!data) return fallback;

  const backendError = data.error || data;

  const details = backendError.details;
  if (Array.isArray(details) && details.length > 0) {
    const issues = details.map((d) => d?.issue).filter(Boolean);
    if (issues.length > 0) return issues.join(", ");
  }

  return (
    data.message ||
    backendError.message ||
    backendError?.error?.message ||
    fallback
  );
}

export const taskApi = {
  getByUserStory: async (userStoryId, token) => {
    const res = await fetch(`${BASE_URL}/tasks/userStory/${userStoryId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to fetch tasks"));

    return data.models || [];
  },

  getById: async (taskId, token) => {
    const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to fetch task"));

    return data.model;
  },

  create: async (body, token) => {
    const res = await fetch(`${BASE_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to create task"));

    return data.model;
  },

  update: async (taskId, body, token) => {
    const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to update task"));

    return data.model;
  },

  delete: async (taskId, token) => {
    const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to delete task"));

    return data;
  },

  changeStatus: async (taskId, body, token) => {
    const res = await fetch(`${BASE_URL}/tasks/${taskId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to update task status"));

    return data.model;
  },

  getHistory: async (taskId, token) => {
    const res = await fetch(`${BASE_URL}/tasks/${taskId}/history`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to fetch task history"));

    return data.model;
  },
};