import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  createProject as createProjectApi,
  updateProject as updateProjectApi,
  deleteProject as deleteProjectApi,
} from "../../api/projects";
import { useAuthStore } from "../../store/authStore";
import { useProjectStore } from "../../store/projectStore";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import Modal from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { Input, Textarea } from "../../components/shared/Input";
import { Badge } from "../../components/shared/Badge";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import Toast from "../../components/shared/Toast";
import {
  FolderOpen,
  X,
  Plus,
  GraduationCap,
  Building2,
  Users,
  Zap,
  PenLine,
  Trash2,
  Search,
  AlertCircle,
} from "lucide-react";

// ── Constants ─────────────────────────────────────────────────────────────────
const EMPTY_FORM = {
  title: "",
  description: "",
  academicSupervisorId: "",
  companySupervisorId: "",
};

const validateForm = (form) => {
  const errors = {};
  if (!form.title?.trim()) errors.title = "Project title is required";
  else if (form.title.trim().length < 3)
    errors.title = "Title must be at least 3 characters";
  else if (form.title.trim().length > 200)
    errors.title = "Title must be less than 200 characters";
  return errors;
};

// ── Sub-components ──────────────────────────────────────────────────────────
const ErrorBanner = ({ message }) => (
  <div
    className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3
    rounded-xl flex items-start gap-2.5"
  >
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

// ── Page ────────────────────────────────────────────────────────────────────
export default function ProjectsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? "";

  const projects = useProjectStore((s) => s.projects);
  const users = useProjectStore((s) => s.users);
  const loading = useProjectStore((s) => s.loading);
  const error = useProjectStore((s) => s.error);
  const loadProjects = useProjectStore((s) => s.loadProjects);
  const loadUsers = useProjectStore((s) => s.loadUsers);

  const isStudent = role === "student";
  const isSupervisor =
    role === "academic_supervisor" || role === "company_supervisor";
  const hasProject = isStudent && projects.length > 0;
  const canEdit = isStudent;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [selectedProject, setSelectedProject] = useState(null);

  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [createErrors, setCreateErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => setToast({ message, type });

  const [search, setSearch] = useState("");

  useEffect(() => {
    loadProjects();
    loadUsers();
  }, [loadProjects, loadUsers]);

  const academicSupervisors = useMemo(
    () => users.filter((u) => u.role === "academic_supervisor"),
    [users]
  );
  const companySupervisors = useMemo(
    () => users.filter((u) => u.role === "company_supervisor"),
    [users]
  );

  const filteredProjects = useMemo(() => {
    const q = search.toLowerCase();
    return projects.filter((p) => p.title?.toLowerCase().includes(q));
  }, [projects, search]);

  const openDetail = (project) => {
    setSelectedProject(project);
    setShowDetailModal(true);
  };

  const openEdit = (project) => {
    setSelectedProject(project);
    setEditForm({
      title: project.title,
      description: project.description || "",
      academicSupervisorId:
        project.academicSupervisorId?._id ||
        project.academicSupervisorId ||
        "",
      companySupervisorId:
        project.companySupervisorId?._id ||
        project.companySupervisorId ||
        "",
    });
    setEditErrors({});
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const openDelete = (project) => {
    setSelectedProject(project);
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

  const mapCreateApiError = (msg) => {
    if (!msg) return "Failed to create project.";
    if (msg.includes("already has a project"))
      return "You already have a project. Only one project is allowed.";
    if (msg.includes("Academic supervisor"))
      return "Selected academic supervisor was not found.";
    if (msg.includes("Company supervisor"))
      return "Selected company supervisor was not found.";
    return msg;
  };

  const mapUpdateApiError = (msg) => {
    if (!msg) return "Failed to update project.";
    if (msg.includes("already has a project"))
      return "You already have a project. Only one project is allowed.";
    if (msg.includes("Academic supervisor"))
      return "Selected academic supervisor was not found.";
    if (msg.includes("Company supervisor"))
      return "Selected company supervisor was not found.";
    return msg;
  };

  const buildPayload = (form) => ({
    title: form.title.trim(),
    description: form.description?.trim() || undefined,
    ...(form.academicSupervisorId
      ? { academicSupervisorId: form.academicSupervisorId }
      : {}),
    ...(form.companySupervisorId
      ? { companySupervisorId: form.companySupervisorId }
      : {}),
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    const errors = validateForm(createForm);
    if (Object.keys(errors).length > 0) {
      setCreateErrors(errors);
      return;
    }
    setSubmitting(true);
    try {
      await createProjectApi(buildPayload(createForm));
      closeCreateModal();
      showToast("Project created successfully!");
      await loadProjects();
    } catch (err) {
      const msg = err.message || "";
      setCreateErrors({ api: mapCreateApiError(msg) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const errors = validateForm(editForm);
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }
    setSubmitting(true);
    try {
      await updateProjectApi(selectedProject._id, buildPayload(editForm));
      closeEditModal();
      showToast("Project updated successfully!");
      await loadProjects();
    } catch (err) {
      const msg = err.message || "";
      setEditErrors({ api: mapUpdateApiError(msg) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProjectApi(selectedProject._id);
      setShowDeleteDialog(false);
      setSelectedProject(null);
      showToast("Project deleted.");
      await loadProjects();
    } catch (err) {
      setShowDeleteDialog(false);
      showToast(err.message || "Failed to delete project.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const cardRoleBadge = () => {
    if (role === "student")
      return <Badge variant="active" label="My Project" />;
    if (role === "academic_supervisor")
      return (
        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full shrink-0">
          Academic
        </span>
      );
    if (role === "company_supervisor")
      return (
        <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full shrink-0">
          Company
        </span>
      );
    return null;
  };

  const infoRow = (IconCmp, label, value) => (
    <div className="flex items-center gap-2 text-sm text-gray-500 py-1">
      <IconCmp className="w-4 h-4 text-gray-400 shrink-0" />
      <span className="text-gray-400">{label}</span>
      <span className="font-medium text-gray-700 truncate">{value}</span>
    </div>
  );

  const resolveName = (field) => {
    if (!field) return "Not assigned";
    if (typeof field === "object" && field.name) return field.name;
    return "Not assigned";
  };

  return (
    <AppLayout title="Projects">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="mb-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Projects</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {isStudent ? "Your PFE project" : "Projects you supervise"}
            </p>
            {isSupervisor && (
              <div
                className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50
                border border-amber-200 px-3 py-2 rounded-lg w-fit mt-2"
              >
                <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                You have read-only access to projects
              </div>
            )}
          </div>
          {isStudent && !hasProject && (
            <Button
              variant="primary"
              iconLeft={<Plus className="h-4 w-4" />}
              onClick={() => setShowCreateModal(true)}
            >
              New Project
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex items-center flex-1 max-w-xs">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200
              rounded-full w-full focus:outline-none focus:ring-2
              focus:ring-primary-400 focus:bg-white transition"
          />
        </div>
      </div>

      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-600 text-sm
          px-4 py-3 rounded-xl mb-4 flex items-center gap-2"
        >
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={
            search
              ? "No projects match your search"
              : isStudent && !hasProject
                ? "No project yet"
                : isSupervisor
                  ? "No projects assigned"
                  : "No projects found"
          }
          subtitle={
            search
              ? "Try a different search term"
              : isStudent && !hasProject
                ? "Create your first PFE project"
                : isSupervisor
                  ? "You have no projects to supervise yet"
                  : "No projects to display"
          }
          action={
            isStudent &&
            !hasProject &&
            !search && (
              <Button
                variant="primary"
                className="mt-4"
                iconLeft={<Plus className="h-4 w-4" />}
                onClick={() => setShowCreateModal(true)}
              >
                New Project
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <Card
              key={project._id}
              variant="interactive"
              onClick={() => openDetail(project)}
            >
              <Card.Header>
                <div className="flex-1 min-w-0">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mb-3">
                    <FolderOpen className="h-5 w-5 text-primary-500" />
                  </div>
                  <Card.Title>{project.title}</Card.Title>
                  <Card.Subtitle className="line-clamp-2">
                    {project.description || "No description"}
                  </Card.Subtitle>
                </div>
                <div className="shrink-0 pt-1">{cardRoleBadge()}</div>
              </Card.Header>
              <Card.Body>
                {infoRow(
                  Users,
                  "Student: ",
                  resolveName(project.studentId)
                )}
                {infoRow(
                  GraduationCap,
                  "Academic: ",
                  resolveName(project.academicSupervisorId)
                )}
                {infoRow(
                  Building2,
                  "Company: ",
                  resolveName(project.companySupervisorId)
                )}
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      {canEdit && !hasProject && (
        <Modal isOpen={showCreateModal} onClose={closeCreateModal} size="md">
          <Modal.Header
            title="Create Project"
            subtitle="Fill in the details for your PFE project"
            onClose={closeCreateModal}
          />
          <Modal.Body>
            <div className="space-y-4">
              {createErrors.api && <ErrorBanner message={createErrors.api} />}
              <Input
                label="Project Title"
                value={createForm.title}
                onChange={(e) => {
                  setCreateForm({ ...createForm, title: e.target.value });
                  setCreateErrors({ ...createErrors, title: "" });
                }}
                placeholder="Project title"
                error={createErrors.title}
                required
              />
              <Textarea
                label="Description"
                value={createForm.description}
                onChange={(e) =>
                  setCreateForm({ ...createForm, description: e.target.value })
                }
                placeholder="Optional description"
                rows={3}
              />
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Academic Supervisor
                </p>
                <p className="text-xs text-gray-400 mb-1.5">Optional</p>
                <select
                  value={createForm.academicSupervisorId}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      academicSupervisorId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl
                    bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-gray-700"
                >
                  <option value="">— Select academic supervisor —</option>
                  {academicSupervisors.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Company Supervisor
                </p>
                <p className="text-xs text-gray-400 mb-1.5">Optional</p>
                <select
                  value={createForm.companySupervisorId}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      companySupervisorId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl
                    bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-gray-700"
                >
                  <option value="">— Select company supervisor —</option>
                  {companySupervisors.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="ghost"
              iconLeft={<X className="h-4 w-4" />}
              onClick={closeCreateModal}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              iconLeft={<Plus className="h-4 w-4" />}
              loading={submitting}
              onClick={handleCreate}
            >
              Create Project
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {selectedProject && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          size="xl"
        >
          <Modal.Header
            title={selectedProject.title}
            subtitle="Project details"
            onClose={() => setShowDetailModal(false)}
          />
          <Modal.Body>
            <div className="space-y-5">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  Description
                </p>
                <p className="text-sm text-gray-500">
                  {selectedProject.description || "No description"}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Team</p>
                <div>
                  {infoRow(
                    Users,
                    "Student: ",
                    resolveName(selectedProject?.studentId)
                  )}
                  {infoRow(
                    GraduationCap,
                    "Academic Supervisor: ",
                    resolveName(selectedProject?.academicSupervisorId)
                  )}
                  {infoRow(
                    Building2,
                    "Company Supervisor: ",
                    resolveName(selectedProject?.companySupervisorId)
                  )}
                </div>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="flex-wrap">
            {canEdit && (
              <>
                <Button
                  variant="ghost"
                  iconLeft={<PenLine className="h-4 w-4" />}
                  onClick={() => openEdit(selectedProject)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  iconLeft={<Trash2 className="h-4 w-4" />}
                  onClick={() => openDelete(selectedProject)}
                >
                  Delete
                </Button>
              </>
            )}
            <Button
              variant="secondary"
              iconLeft={<Zap className="h-4 w-4" />}
              onClick={() =>
                navigate(`/projects/${selectedProject._id}/sprints`)
              }
            >
              View Sprints
            </Button>
            <Button
              variant="primary"
              iconLeft={<X className="h-4 w-4" />}
              onClick={() => setShowDetailModal(false)}
            >
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {canEdit && selectedProject && (
        <Modal isOpen={showEditModal} onClose={closeEditModal} size="md">
          <Modal.Header
            title="Edit Project"
            subtitle="Update project details"
            onClose={closeEditModal}
          />
          <Modal.Body>
            <div className="space-y-4">
              {editErrors.api && <ErrorBanner message={editErrors.api} />}
              <Input
                label="Project Title"
                value={editForm.title}
                onChange={(e) => {
                  setEditForm({ ...editForm, title: e.target.value });
                  setEditErrors({ ...editErrors, title: "" });
                }}
                error={editErrors.title}
                required
              />
              <Textarea
                label="Description"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                rows={3}
              />
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Academic Supervisor
                </p>
                <p className="text-xs text-gray-400 mb-1.5">Optional</p>
                <select
                  value={editForm.academicSupervisorId}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      academicSupervisorId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl
                    bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-gray-700"
                >
                  <option value="">— Select academic supervisor —</option>
                  {academicSupervisors.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Company Supervisor
                </p>
                <p className="text-xs text-gray-400 mb-1.5">Optional</p>
                <select
                  value={editForm.companySupervisorId}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      companySupervisorId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl
                    bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 text-gray-700"
                >
                  <option value="">— Select company supervisor —</option>
                  {companySupervisors.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="ghost"
              iconLeft={<X className="h-4 w-4" />}
              onClick={closeEditModal}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              iconLeft={<PenLine className="h-4 w-4" />}
              loading={submitting}
              onClick={handleEdit}
            >
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {canEdit && (
        <ConfirmDialog
          isOpen={showDeleteDialog}
          onClose={() => setShowDeleteDialog(false)}
          onConfirm={handleDelete}
          loading={deleting}
          title="Delete Project"
          description={`Are you sure you want to delete "${selectedProject?.title}"? 
All sprints, user stories and tasks will be permanently lost.`}
          confirmLabel="Delete Project"
          cancelLabel="Cancel"
        />
      )}
    </AppLayout>
  );
}
