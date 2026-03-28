import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import { Button } from "../../components/shared/Button";
import Modal from "../../components/shared/Modal";
import Alert from "../../components/shared/Alert";
import {
  Input,
  Textarea,
  DateInput,
  FormRow,
  Select,
} from "../../components/shared/Input";

import { useProjects } from "../../hooks/useProjects";
import { useSprints } from "../../hooks/useSprints";
import { useUserStories } from "../../hooks/team-b/useUserStories";
import { useTasks } from "../../hooks/team-c/useTasks";
import { useAuthStore } from "../../store/authStore";
import { formatDate } from "../../utils/dateUtils";
import { reportApi } from "../../api/team-c/reports";

import {
  Plus,
  ClipboardList,
  PenLine,
  Trash2,
  X,
  CheckCircle2,
  History,
  Workflow,
  Zap,
  FileText,
  FolderOpen,
  Layers3,
  Loader2,
  Sparkles,
} from "lucide-react";

const priorityClasses = {
  LOW: "bg-green-50 text-green-700 border border-green-200",
  MEDIUM: "bg-amber-50 text-amber-700 border border-amber-200",
  HIGH: "bg-red-50 text-red-700 border border-red-200",
};

const statusClasses = {
  TODO: "bg-slate-50 text-slate-700 border border-slate-200",
  IN_PROGRESS: "bg-blue-50 text-blue-700 border border-blue-200",
  STANDBY: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  DONE: "bg-green-50 text-green-700 border border-green-200",
};

const formatDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) return "No date range";
  if (startDate && endDate) return `${formatDate(startDate)} → ${formatDate(endDate)}`;
  if (startDate) return `From ${formatDate(startDate)}`;
  return `Until ${formatDate(endDate)}`;
};

const getEntityState = (startDate, endDate) => {
  const today = new Date();
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (start) start.setHours(0, 0, 0, 0);
  if (end) end.setHours(0, 0, 0, 0);

  if (start && now < start) {
    return { label: "Pending", className: "bg-gray-100 text-gray-600" };
  }
  if (end && now > end) {
    return { label: "Completed", className: "bg-green-100 text-green-700" };
  }
  return { label: "Active", className: "bg-blue-100 text-blue-700" };
};

/* ─────────────────────────────────────────────────────────
   REPORT CARD COMPONENTS  (redesigned)
───────────────────────────────────────────────────────── */

const ProjectReportCard = ({ project, children }) => (
  <div className="rounded-2xl border-2 border-blue-400 bg-white p-6 shadow-md">
    <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-widest text-blue-300 mb-1">
        Project
      </p>
      <h4 className="text-2xl font-extrabold text-gray-900">
        {project?.title || "Project"}
      </h4>
    </div>
    {children}
  </div>
);

const SprintReportCard = ({ sprint, children }) => (
  <div
    className="rounded-2xl border-2 border-blue-300 p-5 shadow-sm"
    style={{ background: "linear-gradient(135deg, #bfdbfe 0%, #93c5fd 100%)" }}
  >
    <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">
      Sprint
    </p>
    <div className="flex items-center justify-between gap-4 mb-1">
      <h5 className="text-lg font-extrabold text-blue-900">
        {sprint?.name || "Sprint"}
      </h5>
      <span className="text-xs text-blue-600 whitespace-nowrap shrink-0">
        {formatDateRange(sprint?.startDate, sprint?.endDate)}
      </span>
    </div>
    {sprint?.description && (
      <p className="text-sm text-blue-700 mb-4">{sprint.description}</p>
    )}
    <div className="mt-4">{children}</div>
  </div>
);

const UserStoryReportCard = ({ userStory, children }) => (
  <div className="rounded-2xl border-2 border-blue-200 bg-blue-50 p-5 shadow-sm">
    <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-1">
      User Story
    </p>
    <div className="flex items-center justify-between gap-4 mb-1">
      <h6 className="text-base font-extrabold text-blue-900">
        {userStory?.title || "User Story"}
      </h6>
      <div className="flex items-center gap-2 shrink-0">
        {userStory?.priority && (
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${priorityClasses[userStory.priority]}`}>
            {userStory.priority}
          </span>
        )}
        <span className="text-xs text-blue-400 whitespace-nowrap">
          {formatDateRange(userStory?.startDate, userStory?.endDate)}
        </span>
      </div>
    </div>
    {userStory?.description && (
      <p className="text-sm text-blue-600 mb-4">{userStory.description}</p>
    )}
    <div className="mt-3">{children}</div>
  </div>
);

const TaskReportCard = ({ task }) => (
  <div className="rounded-2xl border-2 border-gray-800 bg-white p-4 shadow-sm">
    <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
      Task
    </p>
    <div className="flex items-center justify-between gap-4 mb-2">
      <p className="text-sm font-extrabold text-gray-800">
        {task?.title || "Task"}
      </p>
      <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">
        {formatDateRange(task?.startDate, task?.endDate)}
      </span>
    </div>

    {task?.description && (
      <p className="text-sm text-gray-500 mb-3">{task.description}</p>
    )}

    <div className="flex flex-wrap items-center gap-2">
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusClasses[task?.status || "TODO"]}`}>
        Status: {task?.status || "TODO"}
      </span>
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${priorityClasses[task?.priority || "LOW"]}`}>
        Priority: {task?.priority || "LOW"}
      </span>
      <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-slate-50 text-slate-600 border-slate-200">
        Validated: {task?.isValidated ? "Yes" : "No"}
      </span>
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────── */

export default function TasksPage() {
  const navigate = useNavigate();
  const { projectId, sprintId, userStoryId } = useParams();
  const { user } = useAuthStore();

  const { projects } = useProjects();

  const [selectedProjectId, setSelectedProjectId] = useState(projectId || "");
  const { sprints } = useSprints(selectedProjectId);

  const [selectedSprintId, setSelectedSprintId] = useState(sprintId || "");
  const { userStories } = useUserStories(selectedSprintId);

  const [selectedUserStoryId, setSelectedUserStoryId] = useState(userStoryId || "");
  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    changeTaskStatus,
    getTaskHistory,
  } = useTasks(selectedUserStoryId);

  const selectedProject = useMemo(
    () => projects.find((p) => p._id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const selectedSprint = useMemo(
    () => sprints.find((s) => s._id === selectedSprintId) || null,
    [sprints, selectedSprintId]
  );

  const selectedUserStory = useMemo(
    () => userStories.find((u) => u._id === selectedUserStoryId) || null,
    [userStories, selectedUserStoryId]
  );

  useEffect(() => { if (projectId) setSelectedProjectId(projectId); }, [projectId]);
  useEffect(() => { if (sprintId) setSelectedSprintId(sprintId); }, [sprintId]);
  useEffect(() => { if (userStoryId) setSelectedUserStoryId(userStoryId); }, [userStoryId]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [historyModel, setHistoryModel] = useState(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportType, setReportType] = useState("");
  const [reportData, setReportData] = useState(null);

  const [projectReportSelection, setProjectReportSelection] = useState(projectId || "");
  const [sprintReportSelection, setSprintReportSelection] = useState(sprintId || "");

  useEffect(() => { if (projectId) setProjectReportSelection(projectId); }, [projectId]);
  useEffect(() => { if (sprintId) setSprintReportSelection(sprintId); }, [sprintId]);

  const userStoryStart = selectedUserStory?.startDate?.split?.("T")?.[0] || "";
  const userStoryEnd = selectedUserStory?.endDate?.split?.("T")?.[0] || "";

  const [createForm, setCreateForm] = useState({
    title: "", description: "", priority: "LOW", startDate: "", endDate: "",
  });

  const [editForm, setEditForm] = useState({
    title: "", description: "", priority: "LOW", startDate: "", endDate: "",
  });

  const [statusForm, setStatusForm] = useState({ newStatus: "IN_PROGRESS", reason: "" });

  const resetCreateForm = () =>
    setCreateForm({ title: "", description: "", priority: "LOW", startDate: "", endDate: "" });

  const closeCreateModal = () => { setShowCreateModal(false); setFormError(""); resetCreateForm(); };
  const closeEditModal = () => { setShowEditModal(false); setFormError(""); };

  const openTaskDetails = async (task) => {
    setSelectedTask(task);
    setShowDetailModal(true);
    setFormError("");
    try {
      const history = await getTaskHistory(task._id);
      setHistoryModel(history);
    } catch (err) {
      setHistoryModel(null);
      setFormError(err.message);
    }
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setEditForm({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "LOW",
      startDate: task.startDate?.split?.("T")?.[0] || "",
      endDate: task.endDate?.split?.("T")?.[0] || "",
    });
    setShowDetailModal(false);
    setShowEditModal(true);
    setFormError("");
  };

  const openWorkflowModal = async (task) => {
    setSelectedTask(task);
    setShowDetailModal(false);
    setShowWorkflowModal(true);
    setFormError("");
    setStatusForm({ newStatus: task.status === "DONE" ? "DONE" : "IN_PROGRESS", reason: "" });
    try {
      const history = await getTaskHistory(task._id);
      setHistoryModel(history);
    } catch (err) {
      setHistoryModel(null);
      setFormError(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedUserStoryId || !user?.id) return;
    setSubmitting(true); setFormError("");
    try {
      await createTask({ ...createForm, userStory: selectedUserStoryId, assignedTo: user.id });
      closeCreateModal();
    } catch (err) { setFormError(err.message); }
    finally { setSubmitting(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    setSubmitting(true); setFormError("");
    try {
      await updateTask(selectedTask._id, { ...editForm, assignedTo: user?.id });
      closeEditModal();
    } catch (err) { setFormError(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await deleteTask(taskId);
      setShowDetailModal(false); setShowWorkflowModal(false);
      setSelectedTask(null); setHistoryModel(null);
    } catch (err) { setFormError(err.message); }
  };

  const handleStatusChange = async () => {
    if (!selectedTask) return;
    try {
      const updated = await changeTaskStatus(selectedTask._id, statusForm);
      setSelectedTask(updated);
      const history = await getTaskHistory(selectedTask._id);
      setHistoryModel(history);
      setStatusForm((prev) => ({ ...prev, reason: "" }));
    } catch (err) { setFormError(err.message); }
  };

  const openSprintReport = async () => {
    if (!sprintReportSelection) return;
    try {
      setReportLoading(true); setReportError(""); setReportType("sprint"); setReportModalOpen(true);
      const data = await reportApi.getSprintReport(sprintReportSelection);
      setReportData(data);
    } catch (err) {
      setReportError(err.message || "Failed to load sprint report");
      setReportData(null);
    } finally { setReportLoading(false); }
  };

  const openProjectReport = async () => {
    if (!projectReportSelection) return;
    try {
      setReportLoading(true); setReportError(""); setReportType("project"); setReportModalOpen(true);
      const data = await reportApi.getProjectReport(projectReportSelection);
      setReportData(data);
    } catch (err) {
      setReportError(err.message || "Failed to load project report");
      setReportData(null);
    } finally { setReportLoading(false); }
  };

  const userStoryState = getEntityState(selectedUserStory?.startDate, selectedUserStory?.endDate);
  const doneTasksCount = tasks.filter((task) => task.status === "DONE").length;
  const progressPercentage = tasks.length > 0 ? Math.round((doneTasksCount / tasks.length) * 100) : 0;

  return (
    <AppLayout title="Tasks">
      {/* ── Page header ── */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-800">
              {selectedUserStory?.title ? `${selectedUserStory.title} - Tasks` : "Tasks"}
            </h2>
            {selectedUserStory && (
              <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${userStoryState.className}`}>
                <span className="h-2 w-2 rounded-full bg-current opacity-80" />
                {userStoryState.label}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400 mt-1">
            {selectedUserStory
              ? formatDateRange(selectedUserStory.startDate, selectedUserStory.endDate)
              : "Select a user story to manage its tasks"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedProjectId && selectedSprintId && (
            <Button
              variant="ghost"
              iconLeft={<Zap className="h-4 w-4" />}
              className="text-gray-500 hover:text-gray-700"
              onClick={() =>
                navigate(`/projects/${selectedProjectId}/sprints/${selectedSprintId}/userstories`)
              }
            >
              Back to User Stories
            </Button>
          )}
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
            onClick={() => setShowCreateModal(true)}
            disabled={!selectedUserStoryId}
          >
            New Task
          </Button>
        </div>
      </div>

      {error && <Alert message={error} />}
      {formError && <Alert message={formError} />}

      {/* ── Progress bar ── */}
      {selectedUserStory && tasks.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
            <span>Task progress</span>
            <span>{progressPercentage}% completed</span>
          </div>
          <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full bg-primary-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* ── Task grid ── */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : !selectedUserStoryId ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <ClipboardList className="h-8 w-8 text-primary-400" />
          </div>
          <p className="text-gray-600 font-semibold">No user story selected</p>
          <p className="text-gray-400 text-sm mt-1">
            Open tasks from a user story detail modal to keep the hierarchy coherent.
          </p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <ClipboardList className="h-8 w-8 text-primary-400" />
          </div>
          <p className="text-gray-700 font-semibold text-xl">No tasks found</p>
          <p className="text-gray-400 text-sm mt-2">Create your first task for this user story.</p>
          <Button variant="primary" className="mt-5" onClick={() => setShowCreateModal(true)}>
            Create a Task
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {tasks.map((task) => (
            <Card key={task._id} variant="interactive" onClick={() => openTaskDetails(task)}>
              <Card.Header>
                <div>
                  <Card.Title>{task.title}</Card.Title>
                  <Card.Subtitle>{formatDateRange(task.startDate, task.endDate)}</Card.Subtitle>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${priorityClasses[task.priority || "LOW"]}`}>
                    Priority: {task.priority || "LOW"}
                  </span>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[task.status || "TODO"]}`}>
                    Status: {task.status || "TODO"}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{task.description || "No description"}</p>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      {/* ── Reports section ── */}
      <div className="mt-12 border-t border-gray-200 pt-8">
        {/* Title only — no subtitle/description */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-800">Reports</h3>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Project Report card — title only, no subtitle */}
          <Card className="border border-violet-200 bg-violet-50/60 shadow-sm">
            <Card.Header>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-violet-100 flex items-center justify-center">
                  <FolderOpen className="h-5 w-5 text-violet-700" />
                </div>
                <div>
                  <Card.Title>Project Report</Card.Title>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="space-y-4">
                <Select
                  label="Choose a project"
                  value={projectReportSelection}
                  onChange={(e) => setProjectReportSelection(e.target.value)}
                  options={[
                    { value: "", label: "Select a project" },
                    ...projects.map((project) => ({ value: project._id, label: project.title })),
                  ]}
                />
                <Button
                  variant="secondary"
                  iconLeft={<FileText className="h-4 w-4" />}
                  onClick={openProjectReport}
                  disabled={!projectReportSelection}
                >
                  Générer le rapport
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* Sprint Report card — title only, no subtitle */}
          <Card className="border border-blue-200 bg-blue-50/60 shadow-sm">
            <Card.Header>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Layers3 className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <Card.Title>Sprint Report</Card.Title>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="space-y-4">
                <Select
                  label="Choose a sprint"
                  value={sprintReportSelection}
                  onChange={(e) => setSprintReportSelection(e.target.value)}
                  options={[
                    { value: "", label: "Select a sprint" },
                    ...sprints.map((sprint) => ({ value: sprint._id, label: sprint.name })),
                  ]}
                />
                <Button
                  variant="secondary"
                  iconLeft={<Sparkles className="h-4 w-4" />}
                  onClick={openSprintReport}
                  disabled={!sprintReportSelection}
                >
                  Générer le rapport
                </Button>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>

      {/* ── Create Modal ── */}
      <Modal isOpen={showCreateModal} onClose={closeCreateModal} size="xl">
        <Modal.Header title="Create Task" subtitle="Fill in the task details inside the selected user story interval" onClose={closeCreateModal} />
        <Modal.Body>
          <div className="space-y-4">
            {formError && <Alert message={formError} />}
            <Input label="Title" value={createForm.title} onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })} required />
            <Textarea label="Description" value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} rows={4} />
            <Select label="Priority" value={createForm.priority} onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
              options={[{ value: "LOW", label: "Low" }, { value: "MEDIUM", label: "Medium" }, { value: "HIGH", label: "High" }]}
            />
            <FormRow cols={2}>
              <DateInput label="Start Date" value={createForm.startDate} min={userStoryStart} max={userStoryEnd} onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })} required />
              <DateInput label="End Date" value={createForm.endDate} min={createForm.startDate || userStoryStart} max={userStoryEnd} onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })} required />
            </FormRow>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={closeCreateModal}>Cancel</Button>
          <Button variant="primary" iconLeft={<Plus className="h-4 w-4" />} loading={submitting} onClick={handleCreate}>Create Task</Button>
        </Modal.Footer>
      </Modal>

      {/* ── Detail Modal ── */}
      {selectedTask && (
        <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} size="lg">
          <Modal.Header title={selectedTask.title} subtitle={formatDateRange(selectedTask.startDate, selectedTask.endDate)} onClose={() => setShowDetailModal(false)} />
          <Modal.Body>
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${priorityClasses[selectedTask.priority || "LOW"]}`}>
                  Priority: {selectedTask.priority || "LOW"}
                </span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[selectedTask.status || "TODO"]}`}>
                  Status: {selectedTask.status || "TODO"}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Description</p>
                <p className="text-sm text-gray-500">{selectedTask.description || "No description"}</p>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="flex-wrap">
            <Button variant="ghost" iconLeft={<PenLine className="h-4 w-4" />} onClick={() => openEditModal(selectedTask)}>Edit</Button>
            <Button variant="secondary" iconLeft={<Workflow className="h-4 w-4" />} onClick={() => openWorkflowModal(selectedTask)}>Workflow</Button>
            <Button variant="danger" iconLeft={<Trash2 className="h-4 w-4" />} onClick={() => handleDelete(selectedTask._id)}>Delete</Button>
            <Button variant="primary" iconLeft={<X className="h-4 w-4" />} onClick={() => setShowDetailModal(false)}>Close</Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {selectedTask && (
        <Modal isOpen={showEditModal} onClose={closeEditModal} size="xl">
          <Modal.Header title="Edit Task" subtitle="Update task details" onClose={closeEditModal} />
          <Modal.Body>
            <div className="space-y-4">
              {formError && <Alert message={formError} />}
              <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
              <Textarea label="Description" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={4} />
              <Select label="Priority" value={editForm.priority} onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                options={[{ value: "LOW", label: "Low" }, { value: "MEDIUM", label: "Medium" }, { value: "HIGH", label: "High" }]}
              />
              <FormRow cols={2}>
                <DateInput label="Start Date" value={editForm.startDate} min={userStoryStart} max={userStoryEnd} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
                <DateInput label="End Date" value={editForm.endDate} min={editForm.startDate || userStoryStart} max={userStoryEnd} onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} />
              </FormRow>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={closeEditModal}>Cancel</Button>
            <Button variant="primary" iconLeft={<PenLine className="h-4 w-4" />} loading={submitting} onClick={handleEdit}>Save Changes</Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Workflow Modal ── */}
      {selectedTask && (
        <Modal isOpen={showWorkflowModal} onClose={() => setShowWorkflowModal(false)} className="max-w-[1100px]">
          <Modal.Header title={`${selectedTask.title} - Workflow`} subtitle="Change status and view task history" onClose={() => setShowWorkflowModal(false)} />
          <Modal.Body>
            <div className="space-y-6">
              {formError && <Alert message={formError} />}
              <div className="rounded-2xl border border-green-200 bg-green-100/80 px-4 py-3 shadow-sm">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[selectedTask.status || "TODO"]}`}>
                  Current Status: {selectedTask.status || "TODO"}
                </span>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-gray-300 bg-gray-100 p-4 shadow-sm">
                  <Card className="border border-gray-800 bg-white shadow-sm">
                    <Card.Header>
                      <div>
                        <Card.Title>Change Status</Card.Title>
                        <Card.Subtitle>Update the task workflow status</Card.Subtitle>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <div className="space-y-4 rounded-xl border border-gray-300 bg-gray-100 p-4">
                        <Select label="New Status" value={statusForm.newStatus}
                          onChange={(e) => setStatusForm({ ...statusForm, newStatus: e.target.value })}
                          options={[
                            { value: "TODO", label: "To Do" },
                            { value: "IN_PROGRESS", label: "In Progress" },
                            { value: "STANDBY", label: "Standby" },
                            { value: "DONE", label: "Done" },
                          ]}
                        />
                        <Textarea label="Reason" value={statusForm.reason}
                          onChange={(e) => setStatusForm({ ...statusForm, reason: e.target.value })}
                          rows={4} placeholder="Optional reason for the status change"
                        />
                        <Button variant="secondary" iconLeft={<CheckCircle2 className="h-4 w-4" />} onClick={handleStatusChange}>
                          Update Status
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </div>
                <div className="rounded-2xl border border-gray-300 bg-gray-100 p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <History className="h-4 w-4 text-gray-500" />
                    <p className="text-sm font-semibold text-gray-700">Status History</p>
                  </div>
                  {!historyModel?.statusHistory?.length ? (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500">
                      No history available.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {historyModel.statusHistory.map((entry, index) => (
                        <div key={`${entry.changedAt || index}-${index}`} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[entry.toStatus || "TODO"]}`}>
                              {(entry.fromStatus || "None") + " → " + entry.toStatus}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{entry.reason || "No reason provided"}</p>
                          {entry.changedAt && <p className="text-xs text-gray-500 mt-2">{formatDate(entry.changedAt)}</p>}

                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="primary" iconLeft={<X className="h-4 w-4" />} onClick={() => setShowWorkflowModal(false)}>Close</Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Report Modal ── */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => { setReportModalOpen(false); setReportError(""); }}
        className="max-w-[1200px]"
      >
        <Modal.Header
          title={
            <span className="text-2xl font-extrabold text-gray-900">
              {reportType === "project" ? "Project Report" : "Sprint Report"}
            </span>
          }
          onClose={() => { setReportModalOpen(false); setReportError(""); }}
        />
        <Modal.Body>
          <div className="space-y-6">
            {reportError && <Alert message={reportError} />}

            {reportLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
              </div>
            ) : reportType === "project" && reportData ? (
              <ProjectReportCard project={reportData.project}>
                <div className="space-y-5">
                  {reportData.sprints?.length ? (
                    reportData.sprints.map((sprint) => (
                      <SprintReportCard key={sprint._id} sprint={sprint}>
                        <div className="space-y-4">
                          {sprint.userStories?.length ? (
                            sprint.userStories.map((story) => (
                              <UserStoryReportCard key={story._id} userStory={story}>
                                <div className="space-y-3">
                                  {story.tasks?.length ? (
                                    story.tasks.map((task) => (
                                      <TaskReportCard key={task._id} task={task} />
                                    ))
                                  ) : (
                                    <div className="rounded-xl border border-dashed border-emerald-300 bg-white/80 p-4 text-sm text-gray-500">No tasks</div>
                                  )}
                                </div>
                              </UserStoryReportCard>
                            ))
                          ) : (
                            <div className="rounded-xl border border-dashed border-amber-300 bg-white/80 p-4 text-sm text-gray-500">No user stories</div>
                          )}
                        </div>
                      </SprintReportCard>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-blue-300 bg-white/80 p-5 text-sm text-gray-500">No sprints found</div>
                  )}
                </div>
              </ProjectReportCard>
            ) : reportType === "sprint" && reportData ? (
              <SprintReportCard sprint={reportData.sprint}>
                <div className="space-y-4">
                  {reportData.userStories?.length ? (
                    reportData.userStories.map((story) => (
                      <UserStoryReportCard key={story._id} userStory={story}>
                        <div className="space-y-3">
                          {story.tasks?.length ? (
                            story.tasks.map((task) => (
                              <TaskReportCard key={task._id} task={task} />
                            ))
                          ) : (
                            <div className="rounded-xl border border-dashed border-emerald-300 bg-white/80 p-4 text-sm text-gray-500">No tasks</div>
                          )}
                        </div>
                      </UserStoryReportCard>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-amber-300 bg-white/80 p-5 text-sm text-gray-500">No user stories found</div>
                  )}
                </div>
              </SprintReportCard>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-400">
                No report loaded
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" iconLeft={<X className="h-4 w-4" />} onClick={() => setReportModalOpen(false)}>Close</Button>
        </Modal.Footer>
      </Modal>
    </AppLayout>
  );
}