import React from "react";
import AppLayout from "../../components/shared/AppLayout";
import { useStudentValidations } from "../../hooks/team-d/useStudentValidations";

export default function StudentValidationsPage() {
  const {
    loading,
    filteredValidations,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    contextFilter,
    setContextFilter,
  } = useStudentValidations();

  return (
    <AppLayout title="Validation History">
      <div className="max-w-6xl mx-auto font-['Montserrat']">

        {/* TITLE */}
        <h1 className="text-2xl font-bold mb-6">
          Student Validation History
        </h1>

        {/* FILTERS */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">

          <input
            type="text"
            placeholder="Search by task or validator..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-4 py-2 rounded-lg w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 rounded-lg"
          >
            <option value="ALL">All Status</option>
            <option value="VALIDATED">Validated</option>
            <option value="REJECTED">Rejected</option>
          </select>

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

                      {/* ENTITY */}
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
                          {v.meetingId ? "Meeting" : "Outside Meeting"}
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