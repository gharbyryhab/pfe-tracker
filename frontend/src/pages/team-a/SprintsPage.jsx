import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSprints } from "../../hooks/useSprints";
import { getSprintStatus, getSprintProgress, formatDate } from "../../utils/dateUtils";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import { Badge } from "../../components/shared/Badge";
import Modal from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { Input, Textarea, DateInput, FormRow } from "../../components/shared/Input";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import Toast from "../../components/shared/Toast";
import {
  AlertCircle, Plus, Zap, PenLine,
  Trash2, ClipboardList, X, Search, ArrowLeft,
} from "lucide-react";

// ── Constants ─────────────────────────────────────────────────────────────────
const FILTER_OPTIONS = [
  { value: "all",       label: "All"       },
  { value: "Active",    label: "Active"    },
  { value: "À venir",  label: "Upcoming"  },
  { value: "Completed", label: "Completed" },
];

const EMPTY_FORM = { name: "", description: "", startDate: "", endDate: "" };

// ── Sub-components ────────────────────────────────────────────────────────────
const ErrorBanner = ({ message }) => (
  <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3
    rounded-xl flex items-start gap-2.5">
    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-500" />
    <div>
      <p className="font-medium">Unable to save</p>
      <p className="text-red-600 mt-0.5">{message}</p>
    </div>
  </div>
);

const Spinner = () => (
  <div className="flex justify-center py-24">
    <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
  </div>
);

const EmptyState = ({ icon: Icon, title, subtitle, action }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
      <Icon className="h-8 w-8 text-primary-400" />
    </div>
    <p className="text-gray-600 font-semibold">{title}</p>
    <p className="text-gray-400 text-sm mt-1">{subtitle}</p>
    {action}
  </div>
);

// ── Validation ────────────────────────────────────────────────────────────────
const validateForm = (form) => {
  const errors = {};
  if (!form.name?.trim())
    errors.name = "Sprint name is required";
  else if (form.name.trim().length < 2)
    errors.name = "Sprint name must be at least 2 characters";
  else if (form.name.trim().length > 50)
    errors.name = "Sprint name must be less than 50 characters";
  if (!form.startDate)
    errors.startDate = "Start date is required";
  if (!form.endDate)
    errors.endDate = "End date is required";
  if (form.startDate && form.endDate) {
    if (form.endDate < form.startDate)
      errors.endDate = "End date must be after start date";
    else if (form.endDate === form.startDate)
      errors.endDate = "End date must be different from start date";
  }
  return errors;
};

const getSprintBadgeVariant = (status) => {
  if (status.label === "Active")    return "active";
  if (status.label === "Completed") return "done";
  return "pending";
};

// ── Page ──────────────────────────────────────────────────────────────────────
export default function SprintsPage() {
  const { projectId } = useParams();
  const navigate      = useNavigate();
  const {
    role,
    sprints,
    loading,
    error,
    projectsLoading,
    hasProject,
    createSprint,
    updateSprint,
    deleteSprint,
  } = useSprints();

  // ── Permissions ───────────────────────────────────────────────────────────
  const isStudent    = role === "student";
  const isSupervisor = role === "academic_supervisor" || role === "company_supervisor";
  const canEdit      = isStudent;

  // ── Modal state ───────────────────────────────────────────────────────────
  const [showCreateModal,  setShowCreateModal]  = useState(false);
  const [showDetailModal,  setShowDetailModal]  = useState(false);
  const [showEditModal,    setShowEditModal]    = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedSprint,   setSelectedSprint]  = useState(null);

  // ── Form state ────────────────────────────────────────────────────────────
  const [createForm,   setCreateForm]   = useState(EMPTY_FORM);
  const [editForm,     setEditForm]     = useState(EMPTY_FORM);
  const [createErrors, setCreateErrors] = useState({});
  const [editErrors,   setEditErrors]   = useState({});

  // ── Async state ───────────────────────────────────────────────────────────
  const [submitting, setSubmitting] = useState(false);
  const [deleting,   setDeleting]   = useState(false);

  // ── Toast ─────────────────────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => setToast({ message, type });

  // ── Search / filter ───────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const today = new Date().toISOString().split("T")[0];

  // ── Filtered sprints ──────────────────────────────────────────────────────
  const filteredSprints = useMemo(() => {
    return sprints.filter((sprint) => {
      const status = getSprintStatus(sprint.startDate, sprint.endDate);
      const matchesSearch =
        sprint.name.toLowerCase().includes(search.toLowerCase()) ||
        sprint.description?.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "all" || status.label === filter;
      return matchesSearch && matchesFilter;
    });
  }, [sprints, search, filter]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const openDetail = (sprint) => { setSelectedSprint(sprint); setShowDetailModal(true); };

  const openEdit = (sprint) => {
    setSelectedSprint(sprint);
    setEditForm({
      name:        sprint.name,
      description: sprint.description || "",
      startDate:   sprint.startDate?.split("T")[0] || "",
      endDate:     sprint.endDate?.split("T")[0]   || "",
    });
    setEditErrors({});
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const openDelete = (sprint) => {
    setSelectedSprint(sprint);
    setShowDetailModal(false);
    setShowDeleteDialog(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setCreateForm(EMPTY_FORM);
    setCreateErrors({});
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditErrors({});
  };

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    const errors = validateForm(createForm);
    if (Object.keys(errors).length > 0) { setCreateErrors(errors); return; }
    setSubmitting(true);
    try {
      await createSprint(createForm);
      closeCreateModal();
      showToast("Sprint created successfully!");
    } catch (err) {
      setCreateErrors({ api: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const errors = validateForm(editForm);
    if (Object.keys(errors).length > 0) { setEditErrors(errors); return; }
    setSubmitting(true);
    try {
      await updateSprint(selectedSprint._id, editForm);
      closeEditModal();
      showToast("Sprint updated successfully!");
    } catch (err) {
      setEditErrors({ api: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteSprint(selectedSprint._id);
      setShowDeleteDialog(false);
      setSelectedSprint(null);
      showToast("Sprint deleted successfully!");
    } catch (err) {
      setShowDeleteDialog(false);
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  // ── Early returns by role ─────────────────────────────────────────────────
  if (isStudent && !projectId) {
    return (
      <AppLayout title="Sprints">
        {projectsLoading ? <Spinner /> : !hasProject ? (
          <EmptyState
            icon={Zap}
            title="No project found"
            subtitle="Create a project first to manage sprints"
            action={
              <Button variant="primary" className="mt-4" onClick={() => navigate("/projects")}>
                Go to Projects
              </Button>
            }
          />
        ) : null}
      </AppLayout>
    );
  }

  if (isSupervisor && !projectId) {
    return (
      <AppLayout title="Sprints">
        <EmptyState
          icon={Zap}
          title="Select a project first"
          subtitle="Go to the Projects page and click on a project to view its sprints"
          action={
            <Button
              variant="primary"
              className="mt-4"
              iconLeft={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate("/projects")}
            >
              Back to Projects
            </Button>
          }
        />
      </AppLayout>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <AppLayout title="Sprints">

      {/* Toast */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      {/* Page Header */}
      <div className="mb-5">
        <div className="flex items-center gap-3">
          {isSupervisor && projectId && (
            <button
              onClick={() => navigate("/projects")}
              className="w-8 h-8 flex items-center justify-center rounded-lg
                text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Project Sprints</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {isSupervisor
                ? "View and search sprints — read only"
                : "Track and manage your sprints"}
            </p>
          </div>
        </div>

        {isSupervisor && (
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-700
            bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg w-fit">
            <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
            You have read-only access to sprints
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex items-center flex-1 max-w-xs">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sprints..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200
              rounded-full w-full focus:outline-none focus:ring-2
              focus:ring-primary-400 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap
                ${filter === opt.value
                  ? "bg-white text-primary-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {canEdit && (
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
            onClick={() => setShowCreateModal(true)}
          >
            New Sprint
          </Button>
        )}
      </div>

      {/* Global error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm
          px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <Spinner />
      ) : filteredSprints.length === 0 ? (
        <EmptyState
          icon={Zap}
          title={search || filter !== "all" ? "No sprints match your search" : "No sprints found"}
          subtitle={search || filter !== "all" ? "Try different filters" : "Create your first sprint to get started"}
          action={canEdit && !search && filter === "all" && (
            <Button
              variant="primary"
              className="mt-4"
              iconLeft={<Plus className="h-4 w-4" />}
              onClick={() => setShowCreateModal(true)}
            >
              Create a Sprint
            </Button>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSprints.map((sprint) => {
            const status   = getSprintStatus(sprint.startDate, sprint.endDate);
            // ── progress basé sur tâches (vient du backend) ──
            const progress = getSprintProgress(
              sprint.startDate,
              sprint.endDate,
              sprint.progress
            );
            return (
              <Card key={sprint._id} variant="interactive" onClick={() => openDetail(sprint)}>
                <Card.Header>
                  <div className="flex-1 min-w-0">
                    <Card.Title>{sprint.name}</Card.Title>
                    <Card.Subtitle>
                      {formatDate(sprint.startDate)} → {formatDate(sprint.endDate)}
                    </Card.Subtitle>
                  </div>
                  <Badge variant={getSprintBadgeVariant(status)} />
                </Card.Header>
                <Card.Body>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1.5">
                    <div
                      className="bg-primary-600 h-1.5 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400">{progress}% completed</p>
                    {sprint.totalTasks > 0 && (
                      <p className="text-xs text-gray-400">
                        {sprint.doneTasks}/{sprint.totalTasks} tasks
                      </p>
                    )}
                  </div>
                </Card.Body>
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Create Modal — student only ───────────────────────────────────── */}
      {canEdit && (
        <Modal isOpen={showCreateModal} onClose={closeCreateModal} size="md">
          <Modal.Header
            title="Create Sprint"
            subtitle="Fill in the details to create a new sprint"
            onClose={closeCreateModal}
          />
          <Modal.Body>
            <div className="space-y-4">
              {createErrors.api && <ErrorBanner message={createErrors.api} />}
              <Input
                label="Sprint Name"
                value={createForm.name}
                onChange={(e) => { setCreateForm({ ...createForm, name: e.target.value }); setCreateErrors({ ...createErrors, name: "" }); }}
                placeholder="e.g. Sprint 1"
                error={createErrors.name}
                required
              />
              <Textarea
                label="Description"
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                placeholder="Optional description"
                rows={3}
              />
              <FormRow cols={2}>
                <DateInput
                  label="Start Date"
                  min={today}
                  value={createForm.startDate}
                  onChange={(e) => { setCreateForm({ ...createForm, startDate: e.target.value }); setCreateErrors({ ...createErrors, startDate: "" }); }}
                  error={createErrors.startDate}
                  required
                />
                <DateInput
                  label="End Date"
                  min={createForm.startDate || today}
                  value={createForm.endDate}
                  onChange={(e) => { setCreateForm({ ...createForm, endDate: e.target.value }); setCreateErrors({ ...createErrors, endDate: "" }); }}
                  error={createErrors.endDate}
                  required
                />
              </FormRow>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={closeCreateModal}>Cancel</Button>
            <Button variant="primary" iconLeft={<Plus className="h-4 w-4" />} loading={submitting} onClick={handleCreate}>Create Sprint</Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Detail Modal ──────────────────────────────────────────────────── */}
      {selectedSprint && (
        <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} size="xl">
          <Modal.Header
            title={selectedSprint.name}
            subtitle={`${formatDate(selectedSprint.startDate)} → ${formatDate(selectedSprint.endDate)}`}
            onClose={() => setShowDetailModal(false)}
          />
          <Modal.Body>
            <div className="space-y-5">

              {/* Status */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Status:</span>
                <Badge variant={getSprintBadgeVariant(
                  getSprintStatus(selectedSprint.startDate, selectedSprint.endDate)
                )} />
              </div>

              {/* Description */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-500">
                  {selectedSprint.description || "No description provided"}
                </p>
              </div>

              {/* Progress basé sur tâches */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-700">Progress</p>
                  {selectedSprint.totalTasks > 0 && (
                    <span className="text-xs text-gray-400">
                      {selectedSprint.doneTasks} / {selectedSprint.totalTasks} tasks done
                    </span>
                  )}
                </div>
                {(() => {
                  const p = getSprintProgress(
                    selectedSprint.startDate,
                    selectedSprint.endDate,
                    selectedSprint.progress
                  );
                  return (
                    <>
                      <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1.5">
                        <div
                          className="bg-primary-600 h-2.5 rounded-full transition-all"
                          style={{ width: `${p}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400">
                        {selectedSprint.totalTasks === 0
                          ? "No tasks yet — add tasks to track progress"
                          : `${p}% completed`}
                      </p>
                    </>
                  );
                })()}
              </div>

            </div>
          </Modal.Body>
          <Modal.Footer className="flex-wrap">
            {canEdit && (
              <>
                <Button variant="ghost"  iconLeft={<PenLine className="h-4 w-4" />} onClick={() => openEdit(selectedSprint)}>Edit</Button>
                <Button variant="danger" iconLeft={<Trash2  className="h-4 w-4" />} onClick={() => openDelete(selectedSprint)}>Delete</Button>
              </>
            )}
            <Button
              variant="secondary"
              iconLeft={<ClipboardList className="h-4 w-4" />}
              onClick={() => navigate(`/projects/${projectId}/sprints/${selectedSprint._id}/userstories`)}
            >
              User Stories
            </Button>
            <Button variant="primary" iconLeft={<X className="h-4 w-4" />} onClick={() => setShowDetailModal(false)}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Edit Modal — student only ─────────────────────────────────────── */}
      {canEdit && selectedSprint && (
        <Modal isOpen={showEditModal} onClose={closeEditModal} size="md">
          <Modal.Header title="Edit Sprint" subtitle="Update the sprint details" onClose={closeEditModal} />
          <Modal.Body>
            <div className="space-y-4">
              {editErrors.api && <ErrorBanner message={editErrors.api} />}
              <Input
                label="Sprint Name"
                value={editForm.name}
                onChange={(e) => { setEditForm({ ...editForm, name: e.target.value }); setEditErrors({ ...editErrors, name: "" }); }}
                error={editErrors.name}
                required
              />
              <Textarea
                label="Description"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={3}
              />
              <FormRow cols={2}>
                <DateInput
                  label="Start Date"
                  min={today}
                  value={editForm.startDate}
                  onChange={(e) => { setEditForm({ ...editForm, startDate: e.target.value }); setEditErrors({ ...editErrors, startDate: "" }); }}
                  error={editErrors.startDate}
                />
                <DateInput
                  label="End Date"
                  min={editForm.startDate || today}
                  value={editForm.endDate}
                  onChange={(e) => { setEditForm({ ...editForm, endDate: e.target.value }); setEditErrors({ ...editErrors, endDate: "" }); }}
                  error={editErrors.endDate}
                />
              </FormRow>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={closeEditModal}>Cancel</Button>
            <Button variant="primary" iconLeft={<PenLine className="h-4 w-4" />} loading={submitting} onClick={handleEdit}>Save Changes</Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Delete Confirm — student only ─────────────────────────────────── */}
      {canEdit && (
        <ConfirmDialog
          isOpen={showDeleteDialog}
          onClose={() => setShowDeleteDialog(false)}
          onConfirm={handleDelete}
          loading={deleting}
          title="Delete Sprint"
          description={`Are you sure you want to delete "${selectedSprint?.name}"? This action cannot be undone.`}
          confirmLabel="Delete Sprint"
          cancelLabel="Cancel"
        />
      )}

    </AppLayout>
  );
}