// hooks/team-b/useReportVersion.js
import { useState, useEffect, useCallback } from 'react';
import reportVersion from '../../api/team-b/reportVersion';
import { useAuthStore } from '../../store/authStore';

export const useReportVersion = (projectId) => {
  const [reportVersions, setReportVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuthStore();

  const fetchReportVersions = useCallback(async () => {
    if (!projectId || !token) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await reportVersion.getReportVersionsByProject(projectId, token);
      setReportVersions(response.data?.reports || []);
    } catch (err) {
      const message = err.message || 'Failed to load report versions';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [projectId, token]);

  const uploadReportVersion = async (formData) => {
    setLoading(true);
    try {
      const response = await reportVersion.uploadReportVersion(formData, token);
      await fetchReportVersions();
      return { success: true, data: response };
    } catch (err) {
      const message = err.message || 'Upload failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const updateReportVersion = async (reportId, data) => {
    try {
      const response = await reportVersion.updateReportVersion(reportId, data, token);
      return { success: true, data: response.data };
    } catch (err) {
      const message = err.message || 'Update failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const replaceReportFile = async (reportId, formData) => {
    try {
      const response = await reportVersion.updateReportVersionWithFile(reportId, formData, token);
      await fetchReportVersions();
      return { success: true, data: response };
    } catch (err) {
      const message = err.message || 'File replacement failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const deleteReportVersion = async (reportId) => {
    try {
      await reportVersion.deleteReportVersion(reportId, token);
      await fetchReportVersions();
      return { success: true };
    } catch (err) {
      const message = err.message || 'Delete failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  const downloadReportVersion = async (reportId, fileName) => {
    try {
      await reportVersion.downloadReportVersion(reportId, fileName, token);
      return { success: true };
    } catch (err) {
      const message = err.message || 'Download failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  useEffect(() => {
    fetchReportVersions();
  }, [fetchReportVersions]);

  return {
    reportVersions,
    setReportVersions,
    loading,
    error,
    uploadReportVersion,
    updateReportVersion,
    replaceReportFile,
    deleteReportVersion,
    downloadReportVersion,
    refreshReportVersions: fetchReportVersions
  };
};