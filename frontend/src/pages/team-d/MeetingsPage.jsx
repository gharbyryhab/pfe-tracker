// pages/team-d/MeetingsPage.jsx

import { useState } from "react";
import { Plus, Calendar } from "lucide-react";
import AppLayout from "../../components/shared/AppLayout";
import { Modal } from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { Alert } from "../../components/shared/Alert";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import MeetingCard from "../../components/team-d/meetings/MeetingCard";
import MeetingForm from "../../components/team-d/meetings/MeetingForm";
import SummaryModal from "../../components/team-d/meetings/SummaryModal";
import { useMeetings } from "../../hooks/team-d/useMeetings";
import { useProjects } from "../../hooks/useProjects"; // ← added

export default function MeetingsPage() {

  // ── selected projectId for supervisor ─────────────────────────
  // null by default → supervisor sees the select before any fetch
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // ── fetch supervisor's projects for the dropdown ──────────────
  // useProjects fetches GET /projects → returns projects[]
  // For student: projects will be fetched but never displayed
  const {
    projects,
    loading: projectsLoading,
  } = useProjects();

  // ── meetings hook ─────────────────────────────────────────────
  // student   → useMeetings()              → GET /my-meetings
  // supervisor → useMeetings(projectId)    → GET /project/:id
  const {
    meetings,
    loading,
    error,
    isStudent,
    isSupervisor,
    createMeeting,
    updateMeeting,
    completeMeeting,
    deleteMeeting,
  } = useMeetings(selectedProjectId);

  // ── UI state ──────────────────────────────────────────────────
  const [isFormOpen,      setIsFormOpen]      = useState(false);
  const [isSummaryOpen,   setIsSummaryOpen]   = useState(false);
  const [isConfirmOpen,   setIsConfirmOpen]   = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [deletingId,      setDeletingId]      = useState(null);
  const [formLoading,     setFormLoading]     = useState(false);
  const [deleteLoading,   setDeleteLoading]   = useState(false);
  const [formError,       setFormError]       = useState("");

  const handleOpenCreate = () => {
    setSelectedMeeting(null);
    setFormError("");
    setIsFormOpen(true);
  };

  const handleOpenEdit = (meeting) => {
    setSelectedMeeting(meeting);
    setFormError("");
    setIsFormOpen(true);
  };

  const handleOpenComplete = (meeting) => {
    setSelectedMeeting(meeting);
    setIsSummaryOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedMeeting(null);
    setFormError("");
  };

  const handleFormSubmit = async (payload) => {
    setFormLoading(true);
    setFormError("");
    try {
      if (selectedMeeting) {
        await updateMeeting(selectedMeeting._id, payload);
      } else {
        await createMeeting(payload);
      }
      handleCloseForm();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleSummarySubmit = async (summaryText) => {
    setFormLoading(true);
    try {
      await completeMeeting(selectedMeeting._id, summaryText);
      setIsSummaryOpen(false);
      setSelectedMeeting(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = (id) => {
    setDeletingId(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteMeeting(deletingId);
      setIsConfirmOpen(false);
      setDeletingId(null);
    } catch (err) {
      console.error(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCancelDelete = () => {
    setIsConfirmOpen(false);
    setDeletingId(null);
  };

  return (
    <AppLayout title="Meetings">

      {/* ── Page header ────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Meetings</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {/* ── show count only if supervisor picked a project ── */}
            {isSupervisor && !selectedProjectId
              ? "Select a project to view its meetings"
              : `${meetings.length} meeting${meetings.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        {isStudent && (
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
            onClick={handleOpenCreate}
          >
            New meeting
          </Button>
        )}
      </div>

      {/* ── Project selector (supervisor only) ────────────────── */}
      {isSupervisor && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Select a project
          </label>

          {/* ── loading projects ──────────────────────────────── */}
          {projectsLoading ? (
            <div className="h-9 w-72 bg-gray-100 rounded-lg animate-pulse" />
          ) : (
            <select
              value={selectedProjectId ?? ""}
              onChange={(e) =>
                // ── empty string → reset to null ─────────────────
                setSelectedProjectId(e.target.value || null)
              }
              className="w-72 h-9 rounded-lg border border-gray-200 bg-white
                px-3 text-sm text-gray-900 outline-none
                focus:ring-2 focus:ring-primary-300 focus:border-primary-400
                transition-colors duration-150 cursor-pointer"
            >
              {/* ── default placeholder option ───────────────── */}
              <option value="">— Choose a project —</option>

              {/* ── one option per project ───────────────────── */}
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* ── Global fetch error ─────────────────────────────────── */}
      {error && (
        <Alert variant="error" className="mb-4">{error}</Alert>
      )}

      {/* ── Supervisor : prompt to pick a project first ────────── */}
      {isSupervisor && !selectedProjectId && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-100
            flex items-center justify-center mb-4">
            <Calendar className="h-7 w-7 text-gray-400" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">
            No project selected
          </h3>
          <p className="text-sm text-gray-500">
            Choose a project from the list above to see its meetings.
          </p>
        </div>
      )}

      {/* ── Loading meetings ───────────────────────────────────── */}
      {loading && selectedProjectId && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 rounded-full border-4
            border-primary-200 border-t-primary-600" />
        </div>
      )}

      {/* ── Student loading ────────────────────────────────────── */}
      {loading && isStudent && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 rounded-full border-4
            border-primary-200 border-t-primary-600" />
        </div>
      )}

      {/* ── Empty state ────────────────────────────────────────── */}
      {!loading && meetings.length === 0 && (isStudent || selectedProjectId) && (
        <div className="flex flex-col items-center justify-center
          py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-100
            flex items-center justify-center mb-4">
            <Calendar className="h-7 w-7 text-gray-400" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">
            No meetings yet
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {isStudent
              ? "Schedule your first meeting with your supervisor."
              : "No meetings have been scheduled for this project yet."}
          </p>
          {isStudent && (
            <Button
              variant="primary"
              iconLeft={<Plus className="h-4 w-4" />}
              onClick={handleOpenCreate}
            >
              New meeting
            </Button>
          )}
        </div>
      )}

      {/* ── Meetings grid ──────────────────────────────────────── */}
      {!loading && meetings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {meetings.map((meeting) => (
            <MeetingCard
              key={meeting._id}
              meeting={meeting}
              isStudent={isStudent}
              onEdit={handleOpenEdit}
              onComplete={handleOpenComplete}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* ── Create / Edit modal ────────────────────────────────── */}
      <Modal isOpen={isFormOpen} onClose={handleCloseForm} size="lg">
        {formError && (
          <div className="px-6 pt-4">
            <Alert variant="error">{formError}</Alert>
          </div>
        )}
        <MeetingForm
          meeting={selectedMeeting}
          onSubmit={handleFormSubmit}
          onClose={handleCloseForm}
          loading={formLoading}
        />
      </Modal>

      {/* ── Summary modal ──────────────────────────────────────── */}
      <SummaryModal
        isOpen={isSummaryOpen}
        onClose={() => {
          setIsSummaryOpen(false);
          setSelectedMeeting(null);
        }}
        onSubmit={handleSummarySubmit}
        loading={formLoading}
        meeting={selectedMeeting}
      />

      {/* ── Confirm delete dialog ──────────────────────────────── */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Delete this meeting?"
        description="This action is permanent and cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />

    </AppLayout>
  );
}