import { BASE_URL } from "../constants";

export const sprintApi = {
  getByProject: async (projectId, token) => {
    const res = await fetch(`${BASE_URL}/sprints/project/${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data.models;
  },

  create: async (body, token) => {
    const res = await fetch(`${BASE_URL}/sprints`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data.model;
  },

  update: async (id, body, token) => {
    const res = await fetch(`${BASE_URL}/sprints/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data.model;
  },

  delete: async (id, token) => {
    const res = await fetch(`${BASE_URL}/sprints/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Erreur suppression");
  },
};
