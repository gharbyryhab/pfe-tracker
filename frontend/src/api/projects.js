import apiClient from "./client";

function throwApiError(error) {
  const message = error.response?.data?.message || error.message;
  throw new Error(message);
}

/**
 * GET /projects
 * @returns {Promise<Array>}
 */
export async function fetchMyProjects() {
  try {
    const { data } = await apiClient.get("/projects");
    return Array.isArray(data?.models) ? data.models : [];
  } catch (error) {
    throwApiError(error);
  }
}

/**
 * GET /projects/:id
 * @returns {Promise<object>}
 */
export async function fetchProjectById(id) {
  try {
    const { data } = await apiClient.get(`/projects/${id}`);
    return data?.model ?? null;
  } catch (error) {
    throwApiError(error);
  }
}

/**
 * POST /projects
 * body: { title, description, academicSupervisorId, companySupervisorId }
 */
export async function createProject(body) {
  try {
    const { data } = await apiClient.post("/projects", body);
    return data?.model;
  } catch (error) {
    throwApiError(error);
  }
}

/**
 * PUT /projects/:id
 */
export async function updateProject(id, body) {
  try {
    const { data } = await apiClient.put(`/projects/${id}`, body);
    return data?.model;
  } catch (error) {
    throwApiError(error);
  }
}

/**
 * DELETE /projects/:id
 */
export async function deleteProject(id) {
  try {
    await apiClient.delete(`/projects/${id}`);
  } catch (error) {
    throwApiError(error);
  }
}

/**
 * GET /users (supervisor dropdowns, etc.)
 * @param {object} [params] — optional query e.g. { role, limit, page, search }
 */
export async function fetchAllUsers(params = {}) {
  try {
    const { data } = await apiClient.get("/users", {
      params: { page: 1, limit: 500, ...params },
    });
    return Array.isArray(data?.model) ? data.model : [];
  } catch (error) {
    throwApiError(error);
  }
}

/** @deprecated Prefer named exports; token arg ignored (Bearer from localStorage). */
export const projectApi = {
  getAll: () => fetchMyProjects(),
  getById: (id) => fetchProjectById(id),
  create: (body) => createProject(body),
  update: (id, body) => updateProject(id, body),
  delete: (id) => deleteProject(id),
};


export async function fetchProjectTracking(projectId) {
  try {
    const { data } = await apiClient.get(
      `/projects/${projectId}/tracking`
    );

    return data?.sprints || [];
  } catch (error) {
    throwApiError(error);
  }
}


export async function fetchSupervisorProjects(role) {
  try {
    let route = "";

    if (role === "academic_supervisor") {
      route = "academic/projects";
    } else if (role === "company_supervisor") {
      route = "company/projects";
    } else {
      throw new Error("Role not allowed to access projects");
    }

    const { data } = await apiClient.get(
      `/projects/supervisor/${route}`
    );

    return Array.isArray(data?.models) ? data.models : [];
  } catch (error) {
    throwApiError(error);
  }
}