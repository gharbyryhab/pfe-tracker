import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProjects } from "../../hooks/useProjects";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import { Button } from "../../components/shared/Button";
import { Input, Textarea } from "../../components/shared/Input";
import Modal from "../../components/shared/Modal";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { projects, loading, error, createProject } = useProjects();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const closeModal = () => {
    setShowModal(false);
    setFormError("");
    setForm({ title: "", description: "" });
  };

  const getErrorMessage = (message) => {
    if (!message) return "An error occurred";
    if (
      message.toLowerCase().includes("conflict") ||
      message.includes("409") ||
      message.includes("already")
    )
      return "⚠️ You already have a project. A student can only have one active project.";
    return message;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await createProject(form);
      closeModal();
    } catch (err) {
      setFormError(getErrorMessage(err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Projects">

      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Projects</h2>
          <p className="text-sm text-gray-400 mt-0.5">Manage and track your projects</p>
        </div>
        <Button
          variant="primary"
          iconLeft={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }
          onClick={() => setShowModal(true)}
        >
          New Project
        </Button>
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

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>

      /* Empty state */
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7a2 2 0 012-2h3.586a1 1 0 01.707.293L10.414 6.5H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
            </svg>
          </div>
          <p className="text-gray-600 font-semibold">No projects found</p>
          <p className="text-gray-400 text-sm mt-1">Create your first project to get started</p>
          <Button
            variant="primary"
            className="mt-4"
            onClick={() => setShowModal(true)}
          >
            Create a Project
          </Button>
        </div>

      /* Projects grid */
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Card
              key={p._id}
              variant="interactive"
              onClick={() => navigate(`/projects/${p._id}/sprints`)}
            >
              <Card.Header>
                <div>
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7a2 2 0 012-2h3.586a1 1 0 01.707.293L10.414 6.5H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
                    </svg>
                  </div>
                  <Card.Title>{p.title}</Card.Title>
                  <Card.Subtitle>{p.description || "No description"}</Card.Subtitle>
                </div>
              </Card.Header>
              <Card.Footer>
                <p className="text-xs text-gray-400">Click to view sprints →</p>
              </Card.Footer>
            </Card>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal isOpen={showModal} onClose={closeModal} size="md">
        <Modal.Header
          title="Create a Project"
          subtitle="Fill in the details to create a new project"
          onClose={closeModal}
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
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Project title"
              required
            />
            <Textarea
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional description"
              rows={3}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" onClick={closeModal} type="button">
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            loading={submitting}
            onClick={handleCreate}
          >
            Create
          </Button>
        </Modal.Footer>
      </Modal>

    </AppLayout>
  );
}