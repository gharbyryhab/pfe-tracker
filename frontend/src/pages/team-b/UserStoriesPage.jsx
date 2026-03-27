import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSprints } from "../../hooks/useSprints";
import { useUserStories } from "../../hooks/team-b/useUserStories";
import { getSprintStatus, getSprintProgress, formatDate } from "../../utils/dateUtils";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import { Badge } from "../../components/shared/Badge";
import Modal from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { Input, Textarea, DateInput, FormRow, Select } from "../../components/shared/Input";
import Alert from "../../components/shared/Alert";
import {
  Plus,
  Zap,
  PenLine,
  Trash2,
  X,
  ClipboardList,
} from "lucide-react";

const priorityPillClasses = {
  LOW: "bg-green-50 text-green-700 border border-green-200",
  MEDIUM: "bg-amber-50 text-amber-700 border border-amber-200",
  HIGH: "bg-red-50 text-red-700 border border-red-200",
};

const formatDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) return "No date range";
  if (startDate && endDate) return `${formatDate(startDate)} → ${formatDate(endDate)}`;
  if (startDate) return `From ${formatDate(startDate)}`;
  return `Until ${formatDate(endDate)}`;
};

export default function UserStoriesPage() {
  const navigate = useNavigate();
  const { projectId, sprintId } = useParams();

  const { sprints, loading: sprintsLoading, error: sprintsError } = useSprints(projectId);
  const sprint = sprints.find((s) => s._id === sprintId) || null;

  const {
    userStories,
    loading: userStoriesLoading,
    error: userStoriesError,
    createUserStory,
    updateUserStory,
    deleteUserStory,
  } = useUserStories(sprintId);

  const sprintStart = sprint?.startDate?.split?.("T")?.[0];
  const sprintEnd = sprint?.endDate?.split?.("T")?.[0];

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUserStory, setSelectedUserStory] = useState(null);

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    priority: "LOW",
    startDate: "",
    endDate: "",
  });

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    priority: "LOW",
    startDate: "",
    endDate: "",
  });

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormError("");
    setCreateForm({ title: "", description: "", priority: "LOW", startDate: "", endDate: "" });
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setFormError("");
  };

  const openDetail = (userStory) => {
    setSelectedUserStory(userStory);
    setShowDetailModal(true);
  };

  const openEdit = (userStory) => {
    setSelectedUserStory(userStory);
    setEditForm({
      title: userStory.title || "",
      description: userStory.description || "",
      priority: userStory.priority || "LOW",
      startDate: userStory.startDate?.split?.("T")?.[0] || "",
      endDate: userStory.endDate?.split?.("T")?.[0] || "",
    });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await createUserStory(createForm);
      closeCreateModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await updateUserStory(selectedUserStory._id, editForm);
      closeEditModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user story?")) return;
    try {
      await deleteUserStory(id);
      setShowDetailModal(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const getSprintBadgeVariant = (status) => {
    if (status.label === "Active") return "active";
    if (status.label === "Completed") return "done";
    return "pending";
  };

  return (
    <AppLayout title="User Stories">
      {/* Page Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl font-bold text-gray-800 truncate">
              {sprint?.name ? `${sprint.name} - User Stories` : "User Stories"}
            </h2>
            {sprint && (
              <Badge
                variant={getSprintBadgeVariant(getSprintStatus(sprint.startDate, sprint.endDate))}
              />
            )}
          </div>
          {sprint && (
            <p className="text-sm text-gray-400 mt-1">
              {formatDateRange(sprint.startDate, sprint.endDate)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate(`/projects/${projectId}/sprints`)}>
            <span className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Back to Sprints
            </span>
          </Button>
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
            onClick={() => setShowCreateModal(true)}
            disabled={!sprintId}
          >
            New User Story
          </Button>
        </div>
      </div>

      {/* Global errors */}
      {(sprintsError || userStoriesError) && <Alert message={sprintsError || userStoriesError} />}

      {/* Loading */}
      {sprintsLoading || userStoriesLoading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : !sprint ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <Zap className="h-8 w-8 text-primary-400" />
          </div>
          <p className="text-gray-600 font-semibold">Sprint not found</p>
          <p className="text-gray-400 text-sm mt-1">Select a sprint from the sprints page.</p>
        </div>
      ) : userStories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <ClipboardList className="h-8 w-8 text-primary-400" />
          </div>
          <p className="text-gray-600 font-semibold">No user stories found</p>
          <p className="text-gray-400 text-sm mt-1">Create your first user story for this sprint.</p>
          <Button variant="primary" className="mt-4" onClick={() => setShowCreateModal(true)}>
            Create a User Story
          </Button>
        </div>
      ) : (
        <div>
          {/* Sprint progress (links with sprint logic) */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">Sprint progress</p>
              <p className="text-xs text-gray-400">
                {getSprintProgress(sprint.startDate, sprint.endDate)}% completed
              </p>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5 mt-2">
              <div
                className="bg-primary-600 h-2.5 rounded-full transition-all"
                style={{ width: `${getSprintProgress(sprint.startDate, sprint.endDate)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {userStories.map((userStory) => (
              <Card
                key={userStory._id}
                variant="interactive"
                onClick={() => openDetail(userStory)}
              >
                <Card.Header>
                  <div className="flex-1 min-w-0">
                    <Card.Title>{userStory.title}</Card.Title>
                    <Card.Subtitle>
                      {formatDateRange(userStory.startDate, userStory.endDate)}
                    </Card.Subtitle>
                  </div>
                </Card.Header>

                <Card.Body>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full inline-flex items-center border ${priorityPillClasses[userStory.priority || "LOW"]}`}
                    >
                      Priority: {userStory.priority || "LOW"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                    {userStory.description || "No description provided"}
                  </p>
                </Card.Body>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ── Create Modal ── */}
      <Modal isOpen={showCreateModal} onClose={closeCreateModal} size="xl">
        <Modal.Header
          title="Create User Story"
          subtitle="Add title, priority, and dates for this sprint"
          onClose={closeCreateModal}
        />
        <Modal.Body>
          <div className="space-y-4">
            {formError && (
              <Alert message={formError} />
            )}

            <Input
              label="Title"
              value={createForm.title}
              onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              placeholder="e.g. User Login"
              required
            />

            <Textarea
              label="Description"
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              placeholder="Optional description"
              rows={3}
            />

            <Select
              label="Priority"
              value={createForm.priority}
              onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
              options={[
                { value: "LOW", label: "Low" },
                { value: "MEDIUM", label: "Medium" },
                { value: "HIGH", label: "High" },
              ]}
            />

            <FormRow cols={2}>
              <DateInput
                label="Start Date"
                min={sprintStart}
                max={sprintEnd}
                value={createForm.startDate}
                onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })}
              />
              <DateInput
                label="End Date"
                min={createForm.startDate || sprintStart}
                max={sprintEnd}
                value={createForm.endDate}
                onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })}
              />
            </FormRow>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={closeCreateModal}>
            Cancel
          </Button>
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
            loading={submitting}
            onClick={handleCreate}
          >
            Create User Story
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ── Detail Modal ── */}
      {selectedUserStory && (
        <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} size="xl">
          <Modal.Header
            title={selectedUserStory.title}
            subtitle={formatDateRange(selectedUserStory.startDate, selectedUserStory.endDate)}
            onClose={() => setShowDetailModal(false)}
          />

          <Modal.Body>
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full inline-flex items-center border ${priorityPillClasses[selectedUserStory.priority || "LOW"]}`}
                >
                  Priority: {selectedUserStory.priority || "LOW"}
                </span>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-500">
                  {selectedUserStory.description || "No description provided"}
                </p>
              </div>
            </div>
          </Modal.Body>

          <Modal.Footer className="flex-wrap">
            <Button
              variant="ghost"
              iconLeft={<PenLine className="h-4 w-4" />}
              onClick={() => openEdit(selectedUserStory)}
            >
              Edit
            </Button>
            <Button variant="secondary" iconLeft={<ClipboardList className="h-4 w-4" />}
              onClick={() => navigate(`/projects/${projectId}/sprints/${sprintId}/userstories/${selectedUserStory._id}/tasks`)}>
              Tasks
            </Button>
            <Button
              variant="danger"
              iconLeft={<Trash2 className="h-4 w-4" />}
              onClick={() => handleDelete(selectedUserStory._id)}
            >
              Delete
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

      {/* ── Edit Modal ── */}
      {selectedUserStory && (
        <Modal isOpen={showEditModal} onClose={closeEditModal} size="xl">
          <Modal.Header
            title="Edit User Story"
            subtitle="Update the story details"
            onClose={closeEditModal}
          />
          <Modal.Body>
            <div className="space-y-4">
              {formError && (
                <Alert message={formError} />
              )}

              <Input
                label="Title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                required
              />

              <Textarea
                label="Description"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={3}
              />

              <Select
                label="Priority"
                value={editForm.priority}
                onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                options={[
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                ]}
              />

              <FormRow cols={2}>
                <DateInput
                  label="Start Date"
                  min={sprintStart}
                  max={sprintEnd}
                  value={editForm.startDate}
                  onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                />
                <DateInput
                  label="End Date"
                  min={editForm.startDate || sprintStart}
                  max={sprintEnd}
                  value={editForm.endDate}
                  onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                />
              </FormRow>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={closeEditModal}>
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
    </AppLayout>
  );
}

