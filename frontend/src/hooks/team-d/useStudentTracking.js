import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { fetchProjectTracking } from "../../api/projects";
import {
  validateTaskAcademic,
  validateTaskCompany,
} from "../../api/team-d/validation";

export const useStudentTracking = () => {
  const { studentId, projectId } = useParams();
  const { token, user } = useAuthStore();

  const [trackingData, setTrackingData] = useState([]);
  const [loading, setLoading] = useState(true);

  // modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);

  // =========================
  // FETCH DATA
  // =========================
  const loadData = useCallback(async () => {
    if (!projectId || !token) return;

    try {
      setLoading(true);
      const data = await fetchProjectTracking(projectId);
      setTrackingData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [projectId, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // =========================
  // OPEN MODAL
  // =========================
  const openConfirmModal = (taskId, action) => {
    setSelectedTask(taskId);
    setSelectedAction(action);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
    setSelectedAction(null);
  };

  // =========================
  // VALIDATION
  // =========================
  const handleValidation = async (taskId, isValid) => {
    if (!taskId || !token || !user) return;

    try {
      const payload = {
        taskId,
        studentId,
        isValid,
        comment: isValid
          ? "Validated from dashboard"
          : "Rejected: Needs rework",
      };

      if (user.role === "academic_supervisor") {
        await validateTaskAcademic(payload);
      } else if (user.role === "company_supervisor") {
        await validateTaskCompany(payload);
      } else {
        throw new Error("You are not allowed to validate this task");
      }

      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const confirmAction = async () => {
    await handleValidation(selectedTask, selectedAction);
    closeModal();
  };

  return {
    studentId,
    projectId,
    trackingData,
    loading,
    isModalOpen,
    selectedAction,
    openConfirmModal,
    closeModal,
    confirmAction,
  };
};