// pages/team-d/MeetingsPage.jsx

import { useState } from "react";
import { Plus, Calendar } from "lucide-react";
import AppLayout from "../../components/shared/AppLayout";
import { Modal } from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { Alert } from "../../components/shared/Alert";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import ResourceSelect from "../../components/shared/ResourceSelect";
import MeetingCard from "../../components/team-d/meetings/MeetingCard";
import MeetingForm from "../../components/team-d/meetings/MeetingForm";
import SummaryModal from "../../components/team-d/meetings/SummaryModal";
import MeetingDetailModal from "../../components/team-d/meetings/MeetingDetailModal";
import { useMeetings } from "../../hooks/team-d/useMeetings";
import { useAuthStore } from "../../store/authStore";
import { projectApi } from "../../api/projects";
import Toast from "../../components/shared/Toast";

export default function MeetingsPage() {
  const { token } = useAuthStore();
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const {
    meetings, loading, error,
    isStudent, isSupervisor,
    createMeeting, updateMeeting,
    completeMeeting, deleteMeeting,
    refetch,
  } = useMeetings(selectedProjectId);

  // ── erreur dans le formulaire (create / update) ───────────────
  const [formError,   setFormError]   = useState("");
  // ── toast de notification (succès ou erreur) ──────────────────
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => setToast({ message, type });

  // ── detail modal ──────────────────────────────────────────────
  const [isDetailOpen,  setIsDetailOpen]  = useState(false);
  const [detailMeeting, setDetailMeeting] = useState(null);

  // ── form / summary / confirm ──────────────────────────────────
  const [isFormOpen,      setIsFormOpen]      = useState(false);
  const [isSummaryOpen,   setIsSummaryOpen]   = useState(false);
  const [isConfirmOpen,   setIsConfirmOpen]   = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [deletingId,      setDeletingId]      = useState(null);
  const [formLoading,     setFormLoading]     = useState(false);
  const [deleteLoading,   setDeleteLoading]   = useState(false);

  // ── detail handlers ───────────────────────────────────────────
  const handleOpenDetail = (meeting) => {
    setDetailMeeting(meeting);
    setIsDetailOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDetailOpen(false);
    setDetailMeeting(null);
  };

  // ── form handlers ─────────────────────────────────────────────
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

  // ── create / update ───────────────────────────────────────────
  const handleFormSubmit = async (payload) => {
    setFormLoading(true);
    setFormError("");
    try {
      if (selectedMeeting) {
        await updateMeeting(selectedMeeting._id, payload);
        handleCloseForm();
        showToast("Meeting updated successfully!");
      } else {
        await createMeeting(payload);
        handleCloseForm();
        showToast("Meeting created successfully!");
      }
      
    } catch (err) {
      // erreur affichée dans le modal uniquement
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // ── complete (summary) ────────────────────────────────────────
  const handleSummarySubmit = async (summaryText) => {
    setFormLoading(true);
    try {
      await completeMeeting(selectedMeeting._id, summaryText);
      setIsSummaryOpen(false);
      setSelectedMeeting(null);
      showToast("Summary added successfully!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setFormLoading(false);
    }
  };

  // ── delete ────────────────────────────────────────────────────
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
      showToast("Meeting deleted successfully!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <AppLayout title="Meetings">

      {/* ── Toast notification (succès ou erreur) ────────────── */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* ── Page header ────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Meetings</h1>
          <p className="text-sm text-gray-500 mt-0.5">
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
          <ResourceSelect
            label="Select a project"
            fetchFn={() => projectApi.getAll(token)}
            labelKey="title"
            placeholder="Choose a project..."
            value={selectedProjectId}
            onChange={(id) => setSelectedProjectId(id)}
            className="w-72"
          />
        </div>
      )}

      {/* ── Erreur de chargement de la liste ──────────────────── */}
      {error && (
        <Alert
          message={error}
          mode="inline"
          variant="error"
          className="mb-4"
        />
      )}

      {/* ── Supervisor prompt ──────────────────────────────────── */}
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

      {/* ── Loading ────────────────────────────────────────────── */}
      {loading && (isStudent || selectedProjectId) && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin h-8 w-8 rounded-full border-4
            border-primary-200 border-t-primary-600" />
        </div>
      )}

      {/* ── Empty state ────────────────────────────────────────── */}
      {!loading && meetings.length === 0 && (isStudent || selectedProjectId) && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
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
              isSupervisor={isSupervisor}
              onClick={handleOpenDetail}
            />
          ))}
        </div>
      )}

      {/* ── Detail modal ───────────────────────────────────────── */}
      <MeetingDetailModal
        isOpen={isDetailOpen}
        onClose={handleCloseDetail}
        meeting={detailMeeting}
        isStudent={isStudent}
        onEdit={(meeting) => {
          handleCloseDetail();
          handleOpenEdit(meeting);
        }}
        onComplete={(meeting) => {
          handleCloseDetail();
          handleOpenComplete(meeting);
        }}
        onDelete={(id) => {
          handleCloseDetail();
          handleDelete(id);
        }}
        onValidated={() => {
          // refetch la liste après validation par le superviseur
          refetch();
        }}
      />

      {/* ── Create / Edit modal ────────────────────────────────── */}
      <Modal isOpen={isFormOpen} onClose={handleCloseForm} size="lg">
        <MeetingForm
          meeting={selectedMeeting}
          onSubmit={handleFormSubmit}
          onClose={handleCloseForm}
          loading={formLoading}
          apiError={formError}
          onClearError={() => setFormError("")}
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

      {/* ── Confirm delete ─────────────────────────────────────── */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => { setIsConfirmOpen(false); setDeletingId(null); }}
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