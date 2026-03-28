import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import { useAuthStore } from "../../store/authStore";
import { BASE_SERVER_URL } from "../../constants";

export default function StudentValidationsPage() {
const { studentId: paramStudentId } = useParams();
const { user } = useAuthStore();
const studentId = paramStudentId || user?._id; 
 const { token } = useAuthStore();

  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(true);

  console.log("Student ID for validations:", studentId);

  // 🔍 FILTER STATES
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [contextFilter, setContextFilter] = useState("ALL");

  // =========================
  // FETCH DATA
  // =========================
  useEffect(() => {
    const fetchValidations = async () => {
      try {
        const res = await fetch(
          `${BASE_SERVER_URL}/api/validations/student/${studentId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await res.json();
        setValidations(data.model || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchValidations();
  }, [studentId, token]);

  // =========================
  // FILTER LOGIC
  // =========================
  const filteredValidations = validations
  .slice() // avoid mutating original array
  .sort((a, b) => {
    const dateA = new Date(a.validationDate || a.createdAt);
    const dateB = new Date(b.validationDate || b.createdAt);
    return dateB - dateA; // DESC → newest first
  })
  .filter((v) => {
    
    const taskTitle = v.taskId?.title?.toLowerCase() || "";
    const userStoryTitle = v.userStoryId?.title?.toLowerCase() || "";
    const reportTitle = v.reportVersionId?.title?.toLowerCase() || "";

    const validatorName =
      v.academicSupervisorId?.name?.toLowerCase() ||
      v.companySupervisorId?.name?.toLowerCase() ||
      "";

    // SEARCH
   const matchesSearch =
      taskTitle.includes(search.toLowerCase()) ||
      userStoryTitle.includes(search.toLowerCase()) ||
      reportTitle.includes(search.toLowerCase()) ||
      validatorName.includes(search.toLowerCase());

    // STATUS
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "VALIDATED" && v.status) ||
      (statusFilter === "REJECTED" && !v.status);

    // CONTEXT
    const matchesContext =
      contextFilter === "ALL" ||
      (contextFilter === "MEETING" && v.meetingId) ||
      (contextFilter === "OUTSIDE" && !v.meetingId);

    return matchesSearch && matchesStatus && matchesContext;
  });

  return (
    <AppLayout title="Validation History">
      <div className="max-w-6xl mx-auto font-['Montserrat']">

        {/* TITLE */}
        <h1 className="text-2xl font-bold mb-6">
          Student Validation History
        </h1>

        {/* 🔍 FILTERS */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">

          {/* SEARCH */}
          <input
            type="text"
            placeholder="Search by task or validator..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-4 py-2 rounded-lg w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          {/* STATUS */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 rounded-lg"
          >
            <option value="ALL">All Status</option>
            <option value="VALIDATED">Validated</option>
            <option value="REJECTED">Rejected</option>
          </select>

          {/* CONTEXT */}
          <select
            value={contextFilter}
            onChange={(e) => setContextFilter(e.target.value)}
            className="border px-3 py-2 rounded-lg"
          >
            <option value="ALL">All Contexts</option>
            <option value="MEETING">Meeting</option>
            <option value="OUTSIDE">Outside Meeting</option>
          </select>

        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin h-10 w-10 border-b-2 border-indigo-600 rounded-full"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow border overflow-x-auto">

            {/* EMPTY STATE */}
            {filteredValidations.length === 0 ? (
              <p className="text-center text-gray-400 py-10">
                No validations found
              </p>
            ) : (
              <table className="w-full text-left">

                <thead>
                  <tr className="bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-6 py-4">Entity</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Validated By</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Context</th>
                    <th className="px-6 py-4">Comment</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredValidations.map((v) => (
                    <tr key={v._id} className="border-t hover:bg-gray-50">

                      {/* TASK */}
                    <td className="px-6 py-4">
  <div className="flex flex-col gap-1">
    {v.taskId && (
      <span className="text-xs bg-indigo-100 text-indigo-700 px-4 py-1 rounded w-fit">
        Task
      </span>
    )}
    {v.userStoryId && (
      <span className="text-xs bg-purple-100 text-purple-700 px-4 py-1 rounded w-fit">
        User Story
      </span>
    )}
    {v.reportVersionId && (
      <span className="text-xs bg-yellow-100 text-yellow-700 px-4 py-1 rounded w-fit">
        Report
      </span>
    )}

    <span className="font-medium">
      {v.taskId?.title ||
        v.userStoryId?.title ||
        v.reportVersionId?.title ||
        "—"}
    </span>
  </div>
</td>

                      {/* STATUS */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            v.status
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {v.status ? "Validated" : "Rejected"}
                        </span>
                      </td>

                      {/* VALIDATOR */}
                      <td className="px-6 py-4">
                        {v.academicSupervisorId
                          ? `Academic: ${v.academicSupervisorId.name}`
                          : v.companySupervisorId
                          ? `Company: ${v.companySupervisorId.name}`
                          : "—"}
                      </td>

                      {/* DATE */}
                      <td className="px-6 py-4 text-gray-500 text-sm">
                        {new Date(
                          v.validationDate || v.createdAt
                        ).toLocaleString()}
                      </td>

                      {/* CONTEXT */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                            v.meetingId
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {v.meetingId
                            ? "Meeting"
                            : "Outside Meeting"}
                        </span>
                      </td>

                      {/* COMMENT */}
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {v.comment || "—"}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}