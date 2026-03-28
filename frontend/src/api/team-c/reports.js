import { BASE_URL } from "../../constants";

function extractErrorMessage(data, fallback = "Report request failed") {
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

export const reportApi = {
  getSprintReport: async (sprintId) => {
    const res = await fetch(`${BASE_URL}/reports/sprint/${sprintId}`);
    const data = await res.json();

    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to generate sprint report"));

    return data.model;
  },

  getProjectReport: async (projectId) => {
    const res = await fetch(`${BASE_URL}/reports/project/${projectId}`);
    const data = await res.json();

    if (!res.ok) throw new Error(extractErrorMessage(data, "Failed to generate project report"));

    return data.model;
  },
};