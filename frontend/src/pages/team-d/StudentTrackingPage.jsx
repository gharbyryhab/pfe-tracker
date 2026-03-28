import React from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import Modal from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { ShieldCheck } from "lucide-react";
import { useStudentTracking } from "../../hooks/team-d/useStudentTracking";

export default function StudentTrackingPage() {
  const navigate = useNavigate();

  const {
    studentId,
    projectId,
    trackingData,
    loading,
    isModalOpen,
    selectedAction,
    openConfirmModal,
    closeModal,
    confirmAction,
  } = useStudentTracking();

  // STUDENT TRACKING PAGE 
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
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition"
            >
              View History
            </button>

            <button
              onClick={() =>
                navigate(`/supervised-projects/${projectId}/report-versions`)
              }
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-gray-800 text-white hover:bg-gray-900 transition"
            >
              View Reports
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

                        {usIndex === 0 && taskIndex === 0 && (
                          <td
                            rowSpan={sprintRowSpan}
                            className="px-6 py-4 font-bold text-indigo-700"
                          >
                            {sprint.name}
                          </td>
                        )}

                        {taskIndex === 0 && (
                          <td
                            rowSpan={usRowSpan}
                            className="px-6 py-4 font-semibold text-gray-700"
                          >
                            {us.title}
                          </td>
                        )}

                        <td className="px-6 py-4 text-gray-700">
                          {task.title}
                        </td>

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

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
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

                        <td className="px-6 py-4 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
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

                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center gap-2">

                            <Button
                              variant="success"
                              size="sm"
                              iconLeft={<ShieldCheck className="h-3.5 w-3.5" />}
                              disabled={task.status !== "DONE" || task.isValidated}
                              onClick={() => openConfirmModal(task._id, true)}
                            >
                              Validate
                            </Button>

                            <Button
                              variant="danger"
                              size="sm"
                              iconLeft={<ShieldCheck className="h-3.5 w-3.5" />}
                              disabled={task.status !== "DONE"}
                              onClick={() => openConfirmModal(task._id, false)}
                            >
                              Reject
                            </Button>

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

      {/* MODAL */}
      <Modal isOpen={isModalOpen} onClose={closeModal} size="md">
        <Modal.Header title="Confirmation" onClose={closeModal} />

        <Modal.Body>
          <p className="text-gray-600">
            Are you sure you want to{" "}
            <span className="font-semibold">
              {selectedAction ? "validate" : "reject"}
            </span>{" "}
            this task?
          </p>
        </Modal.Body>

        <Modal.Footer>
          <button
            onClick={closeModal}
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
        </Modal.Footer>
      </Modal>
    </AppLayout>
  );
}