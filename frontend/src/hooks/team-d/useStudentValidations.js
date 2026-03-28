import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { fetchStudentValidations } from "../../api/team-d/validation";

export const useStudentValidations = () => {
  const { studentId: paramStudentId } = useParams();
  const { user } = useAuthStore();

  const studentId = paramStudentId || user?._id;

  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(true);

  // filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [contextFilter, setContextFilter] = useState("ALL");

  // FETCH DATA
  useEffect(() => {
    const loadValidations = async () => {
      if (!studentId) return;

      try {
        setLoading(true);
        const data = await fetchStudentValidations(studentId);
        setValidations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadValidations();
  }, [studentId]);

  // FILTERED + SORTED DATA
  const filteredValidations = useMemo(() => {
    return validations
      .slice()
      .sort((a, b) => {
        const dateA = new Date(a.validationDate || a.createdAt);
        const dateB = new Date(b.validationDate || b.createdAt);
        return dateB - dateA;
      })
      .filter((v) => {
        const taskTitle = v.taskId?.title?.toLowerCase() || "";
        const userStoryTitle = v.userStoryId?.title?.toLowerCase() || "";
        const reportTitle = v.reportVersionId?.title?.toLowerCase() || "";

        const validatorName =
          v.academicSupervisorId?.name?.toLowerCase() ||
          v.companySupervisorId?.name?.toLowerCase() ||
          "";

        const matchesSearch =
          taskTitle.includes(search.toLowerCase()) ||
          userStoryTitle.includes(search.toLowerCase()) ||
          reportTitle.includes(search.toLowerCase()) ||
          validatorName.includes(search.toLowerCase());

        const matchesStatus =
          statusFilter === "ALL" ||
          (statusFilter === "VALIDATED" && v.status) ||
          (statusFilter === "REJECTED" && !v.status);

        const matchesContext =
          contextFilter === "ALL" ||
          (contextFilter === "MEETING" && v.meetingId) ||
          (contextFilter === "OUTSIDE" && !v.meetingId);

        return matchesSearch && matchesStatus && matchesContext;
      });
  }, [validations, search, statusFilter, contextFilter]);

  return {
    studentId,
    loading,
    validations,
    filteredValidations,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    contextFilter,
    setContextFilter,
  };
};