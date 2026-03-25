import { BASE_URL } from "../../constants";

export const userStoryApi = {
  getBySprint: async (sprintId, token) => {
    const res = await fetch(`${BASE_URL}/userstories/project/sprint/${sprintId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch user stories");

    return data.models || [];
  },

  create: async (body, token) => {
    const res = await fetch(`${BASE_URL}/userstories`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to create user story");

    // Backend returns the created model directly
    return data;
  },

  update: async (id, body, token) => {
    const res = await fetch(`${BASE_URL}/userstories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update user story");

    return data.model || data;
  },

  delete: async (id, token) => {
    const res = await fetch(`${BASE_URL}/userstories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || "Failed to delete user story");
    }
  },
};

