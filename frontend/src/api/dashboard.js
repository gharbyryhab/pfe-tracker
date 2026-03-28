import apiClient from "./client";

export async function fetchProjects() {
  const { data } = await apiClient.get("/dashboard/projects");
  return data;
}

export async function fetchOverview(projectId) {
  const { data } = await apiClient.get(`/dashboard/overview/${projectId}`);
  return data;
}

export async function fetchJournal(query = {}) {
  const { projectId, month, year } = query;
  const params = {};
  if (projectId != null && projectId !== "") params.projectId = projectId;
  if (month != null && month !== "") params.month = month;
  if (year != null && year !== "") params.year = year;

  const { data } = await apiClient.get("/dashboard/journal", { params });
  return data;
}

export async function fetchTimeline(projectId, query = {}) {
  const { month, year } = query;
  const params = {};
  if (month != null && month !== "") params.month = month;
  if (year != null && year !== "") params.year = year;

  const { data } = await apiClient.get(`/dashboard/timeline/${projectId}`, {
    params,
  });
  return data;
}
