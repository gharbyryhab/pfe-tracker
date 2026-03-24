import { useState } from "react";
import { useParams } from "react-router-dom";
import { useSprints } from "../../hooks/useSprints";
import { getSprintStatus, getSprintProgress, formatDate } from "../../utils/dateUtils";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import { Badge } from "../../components/shared/Badge";
import Modal from "../../components/shared/Modal";
import { Button } from "../../components/shared/Button";
import { Input, Textarea, DateInput, FormRow } from "../../components/shared/Input";

export default function SprintsPage() {
  const { projectId } = useParams();
  const { sprints, loading, error, createSprint, updateSprint, deleteSprint } = useSprints(projectId);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const [createForm, setCreateForm] = useState({ name: "", description: "", startDate: "", endDate: "" });
  const [editForm, setEditForm] = useState({ name: "", description: "", startDate: "", endDate: "" });

  const openDetail = (sprint) => {
    setSelectedSprint(sprint);
    setShowDetailModal(true);
  };

  const openEdit = (sprint) => {
    setSelectedSprint(sprint);
    setEditForm({
      name: sprint.name,
      description: sprint.description || "",
      startDate: sprint.startDate?.split("T")[0] || "",
      endDate: sprint.endDate?.split("T")[0] || "",
    });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormError("");
    setCreateForm({ name: "", description: "", startDate: "", endDate: "" });
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setFormError("");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await createSprint(createForm);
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
      await updateSprint(selectedSprint._id, editForm);
      closeEditModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this sprint?")) return;
    try {
      await deleteSprint(id);
      setShowDetailModal(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  // Map getSprintStatus label → Badge variant
  const getSprintBadgeVariant = (status) => {
    if (status.label === "Active") return "active";
    if (status.label === "Completed") return "done";
    return "pending";
  };

  return (
    <AppLayout title="Sprints">

      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Project Sprints</h2>
          <p className="text-sm text-gray-400 mt-0.5">Track and manage your sprints</p>
        </div>
        {projectId && (
          <Button
            variant="primary"
            iconLeft={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
            onClick={() => setShowCreateModal(true)}
          >
            New Sprint
          </Button>
        )}
      </div>

      {/* Global error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* No project selected */}
      {!projectId ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-gray-600 font-semibold">No project selected</p>
          <p className="text-gray-400 text-sm mt-1">Access sprints from the Projects page</p>
        </div>

      /* Loading */
      ) : loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>

      /* Empty state */
      ) : sprints.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-gray-600 font-semibold">No sprints found</p>
          <p className="text-gray-400 text-sm mt-1">Create your first sprint to get started</p>
          <Button variant="primary" className="mt-4" onClick={() => setShowCreateModal(true)}>
            Create a Sprint
          </Button>
        </div>

      /* Sprints grid */
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sprints.map((sprint) => {
            const status = getSprintStatus(sprint.startDate, sprint.endDate);
            const progress = getSprintProgress(sprint.startDate, sprint.endDate);
            const badgeVariant = getSprintBadgeVariant(status);
            return (
              <Card
                key={sprint._id}
                variant="interactive"
                onClick={() => openDetail(sprint)}
              >
                <Card.Header>
                  <div className="flex-1 min-w-0">
                    <Card.Title>{sprint.name}</Card.Title>
                    <Card.Subtitle>
                      {formatDate(sprint.startDate)} → {formatDate(sprint.endDate)}
                    </Card.Subtitle>
                  </div>
                  <Badge variant={badgeVariant} />
                </Card.Header>

                <Card.Body>
                  {/* Progress bar */}
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1.5">
                    <div
                      className="bg-primary-600 h-1.5 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400">{progress}% completed</p>
                </Card.Body>
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Create Modal ── */}
      <Modal isOpen={showCreateModal} onClose={closeCreateModal} size="md">
        <Modal.Header
          title="Create Sprint"
          subtitle="Define the sprint name, dates and description"
          onClose={closeCreateModal}
        />
        <Modal.Body>
          <div className="space-y-4">
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-start gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{formError}</span>
              </div>
            )}
            <Input
              label="Sprint Name"
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              placeholder="e.g. Sprint 1"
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
                onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })}
                required
              />
              <DateInput
                label="End Date"
                min={createForm.startDate || today}
                value={createForm.endDate}
                onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })}
                required
              />
            </FormRow>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" onClick={closeCreateModal}>Cancel</Button>
          <Button variant="primary" loading={submitting} onClick={handleCreate}>
            Create Sprint
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ── Detail Modal ── */}
      {selectedSprint && (
        <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} size="md">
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
                <Badge variant={getSprintBadgeVariant(getSprintStatus(selectedSprint.startDate, selectedSprint.endDate))} />
              </div>

              {/* Description */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-500">
                  {selectedSprint.description || "No description provided"}
                </p>
              </div>

              {/* Progress */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Progress</p>
                {(() => {
                  const p = getSprintProgress(selectedSprint.startDate, selectedSprint.endDate);
                  return (
                    <>
                      <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1.5">
                        <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${p}%` }} />
                      </div>
                      <p className="text-xs text-gray-400">{p}% completed</p>
                    </>
                  );
                })()}
              </div>

            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onClick={() => openEdit(selectedSprint)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => handleDelete(selectedSprint._id)}>
              Delete
            </Button>
            <Button variant="primary" onClick={() => setShowDetailModal(false)}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {selectedSprint && (
        <Modal isOpen={showEditModal} onClose={closeEditModal} size="md">
          <Modal.Header
            title="Edit Sprint"
            subtitle="Update the sprint details"
            onClose={closeEditModal}
          />
          <Modal.Body>
            <div className="space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-start gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{formError}</span>
                </div>
              )}
              <Input
                label="Sprint Name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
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
                  onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                />
                <DateInput
                  label="End Date"
                  min={editForm.startDate || today}
                  value={editForm.endDate}
                  onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                />
              </FormRow>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onClick={closeEditModal}>Cancel</Button>
            <Button variant="primary" loading={submitting} onClick={handleEdit}>
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      )}

    </AppLayout>
  );
}