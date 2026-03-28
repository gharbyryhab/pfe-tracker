import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import Modal from "../../components/shared/Modal";
import { useAuthStore } from "../../store/authStore";
import { BASE_SERVER_URL } from "../../constants";

export default function StudentTrackingPage() {
  const { studentId, projectId } = useParams();
  const { token, user } = useAuthStore();
  const navigate = useNavigate();

  const [trackingData, setTrackingData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);

  // =========================
  // LOAD DATA
  // =========================
  const loadData = async () => {
    if (!projectId || !token) return;
    setLoading(true);

    try {
      const res = await fetch(
        `${BASE_SERVER_URL}/api/projects/${projectId}/tracking`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("API Error");

      const data = await res.json();
      setTrackingData(data.sprints || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [projectId, token]);

  // =========================
  // OPEN MODAL
  // =========================
  const openConfirmModal = (taskId, action) => {
    setSelectedTask(taskId);
    setSelectedAction(action);
    setIsModalOpen(true);
  };

  // =========================
  // VALIDATION FUNCTION
  // =========================
  const handleValidation = async (taskId, isValid) => {
    if (!taskId || !token || !user) return;

    try {
      let endpoint = "";

      if (user.role === "academic_supervisor") {
        endpoint = `${BASE_SERVER_URL}/api/validations`;
      } else if (user.role === "company_supervisor") {
        endpoint = `${BASE_SERVER_URL}/api/validations/company`;
      } else {
        throw new Error("You are not allowed to validate this task");
      }

      const body = {
        isValid,
        taskId,
        studentId,
        comment: isValid
          ? "Validated from dashboard"
          : "Rejected: Needs rework",
      };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Validation error");
      }

      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  // =========================
  // CONFIRM ACTION
  // =========================
  const confirmAction = async () => {
    await handleValidation(selectedTask, selectedAction);
    setIsModalOpen(false);
    setSelectedTask(null);
    setSelectedAction(null);
  };

  return (
    <AppLayout title="Project Tracking">
      <div className="max-w-6xl mx-auto font-['Montserrat']">
        {/* HEADER */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <button
              onClick={() => navigate("/supervisor/projects")}
              className="text-indigo-600 text-sm font-bold flex items-center gap-2 mb-4 hover:bg-indigo-50 p-2 rounded-lg transition"
            >
              ← Back to students
            </button>

            <h1 className="text-3xl font-bold text-gray-900">
              Progress Tracking
            </h1>

            <p className="text-gray-500">
              View sprints and validate tasks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                navigate(`/student-validations/${studentId}`)
              }
              className="px-4 py-2 rounded-lg text-sm font-semibold 
                 bg-indigo-600 text-white hover:bg-indigo-700 transition"
            >
              View History
            </button>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">
                    Sprint
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">
                    User Story
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">
                    Task
                  </th>
                 
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">
                    Priority
                  </th>

                   <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">
                    Status
                  </th>

                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">
                    Validation
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {trackingData.map((sprint) => {
                  const sprintRowSpan = sprint.userStories?.reduce(
                    (acc, us) => acc + (us.tasks?.length || 1),
                    0
                  );

                  return sprint.userStories?.map((us, usIndex) => {
                    const usRowSpan = us.tasks?.length || 1;

                    return us.tasks?.map((task, taskIndex) => (
                      <tr key={task._id} className="hover:bg-gray-50">
                        {/* Sprint */}
                        {usIndex === 0 && taskIndex === 0 && (
                          <td
                            rowSpan={sprintRowSpan}
                            className="px-6 py-4 font-bold text-indigo-700"
                          >
                            {sprint.name}
                          </td>
                        )}

                        {/* User Story */}
                        {taskIndex === 0 && (
                          <td
                            rowSpan={usRowSpan}
                            className="px-6 py-4 font-semibold text-gray-700"
                          >
                            {us.title}
                          </td>
                        )}

                        {/* Task */}
                        <td className="px-6 py-4 text-gray-700">
                          {task.title}
                        </td>


                         {/* Priority */}
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                              task.priority === "HIGH"
                                ? "bg-red-100 text-red-700"
                                : task.priority === "MEDIUM"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {task.priority}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                              task.status === "DONE"
                                ? "bg-green-100 text-green-700"
                                : task.status === "IN_PROGRESS"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {task.status}
                          </span>
                        </td>

                       

                        {/* Validation */}
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                              task.isValidated
                                ? "bg-green-200 text-green-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {task.isValidated
                              ? "Validated"
                              : "Not validated"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              disabled={
                                task.status !== "DONE" || task.isValidated
                              }
                              onClick={() =>
                                openConfirmModal(task._id, true)
                              }
                              className={`px-3 py-1 rounded-full text-[10px] font-bold transition
                              ${
                                task.status !== "DONE" ||
                                task.isValidated
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : "bg-green-100 text-green-700 hover:bg-green-200"
                              }`}
                            >
                              Validate
                            </button>

                            <button
                              disabled={task.status !== "DONE"}
                              onClick={() =>
                                openConfirmModal(task._id, false)
                              }
                              className={`px-3 py-1 rounded-full text-[10px] font-bold transition
                              ${
                                task.status !== "DONE"
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : "bg-red-100 text-red-700 hover:bg-red-200"
                              }`}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ));
                  });
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================= */}
      {/* MODAL CONFIRMATION */}
      {/* ========================= */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Confirmation"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to{" "}
            <span className="font-semibold">
              {selectedAction ? "validate" : "reject"}
            </span>{" "}
            this task?
          </p>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm rounded-lg bg-gray-100 hover:bg-gray-200"
            >
              Cancel
            </button>

            <button
              onClick={confirmAction}
              className={`px-4 py-2 text-sm rounded-lg text-white ${
                selectedAction
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}