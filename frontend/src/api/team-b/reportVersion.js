// api/team-b/reportVersion.js
import { BASE_URL } from "../../constants";

const reportVersion = {
  // Upload a new report version
  uploadReportVersion: async (formData, token) => {
    const res = await fetch(`${BASE_URL}/report-versions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Upload failed");
    return data;
  },

  // Get all report versions for a project
  getReportVersionsByProject: async (projectId, token) => {
    const res = await fetch(`${BASE_URL}/report-versions/project/${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  },

  // Get all validations for a student (used to infer report status)
  getValidationsByStudent: async (studentId, token) => {
    const res = await fetch(`${BASE_URL}/validations/student/${studentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load validations");
    return data;
  },

  // Get single report version by ID
  getReportVersionById: async (reportId, token) => {
    const res = await fetch(`${BASE_URL}/report-versions/${reportId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  },

  // Download report file (increments download count automatically)
  downloadReportVersion: async (reportId, fileName, token) => {
    const res = await fetch(`${BASE_URL}/report-versions/${reportId}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (!res.ok) {
      let errorMessage = "Download failed";
      try {
        const errorData = await res.json();
        if (errorData.message) errorMessage = errorData.message;
      } catch (e) {
        // ignore JSON parse error
      }
      throw new Error(errorMessage);
    }
    
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName || 'report.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // Update report version metadata only (title, fileName)
  updateReportVersion: async (reportId, body, token) => {
    const res = await fetch(`${BASE_URL}/report-versions/${reportId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  },

  // Replace file only (keeps metadata, replaces PDF)
  updateReportVersionWithFile: async (reportId, formData, token) => {
    const res = await fetch(`${BASE_URL}/report-versions/${reportId}/replace`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "File replacement failed");
    return data;
  },

  // Delete report version
  deleteReportVersion: async (reportId, token) => {
    const res = await fetch(`${BASE_URL}/report-versions/${reportId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || "Delete failed");
    }
  },
};

export default reportVersion;