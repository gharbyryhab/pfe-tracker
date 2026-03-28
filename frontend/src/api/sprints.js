import { BASE_URL } from "../constants";

const parseError = async (res) => {
  try {
    const data = await res.json();
    if (typeof data.message === "string") return { message: data.message, status: res.status };
    if (typeof data.error === "string")   return { message: data.error,   status: res.status };
    if (Array.isArray(data.errors))       return { message: data.errors[0]?.msg || "Validation error", status: res.status };
    return { message: "An unexpected error occurred", status: res.status };
  } catch {
    return { message: "An unexpected error occurred", status: res.status };
  }
};

const friendlyError = (message, status) => {
  const msg = typeof message === "string" ? message : JSON.stringify(message) || "";

  if (status === 409 || msg.toLowerCase().includes("conflict") || msg.toLowerCase().includes("already"))
    return "A sprint with this name already exists. Please choose a different name.";
  if (status === 400)
    return msg || "Invalid data. Please check the form fields.";
  if (status === 401)
    return "Your session has expired. Please log in again.";
  if (status === 403)
    return "You do not have permission to perform this action.";
  if (status === 404)
    return "Sprint not found. It may have been deleted.";
  if (status >= 500)
    return "Server error. Please try again later.";
  return msg || "An unexpected error occurred";
};

export const sprintApi = {
  getByProject: async (projectId, token) => {
    const res = await fetch(`${BASE_URL}/sprints/project/${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const { message, status } = await parseError(res);
      throw new Error(friendlyError(message, status));
    }
    const data = await res.json();
    return data.models;
  },

  create: async (body, token) => {
    const res = await fetch(`${BASE_URL}/sprints`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const { message, status } = await parseError(res);
      throw new Error(friendlyError(message, status));
    }
    const data = await res.json();
    return data.model;
  },

  update: async (id, body, token) => {
    const res = await fetch(`${BASE_URL}/sprints/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const { message, status } = await parseError(res);
      throw new Error(friendlyError(message, status));
    }
    const data = await res.json();
    return data.model;
  },

  delete: async (id, token) => {
    const res = await fetch(`${BASE_URL}/sprints/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const { message, status } = await parseError(res);
      throw new Error(friendlyError(message, status));
    }
  },
};