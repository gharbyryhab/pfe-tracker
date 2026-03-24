import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProjects } from "../../hooks/useProjects";
import AppLayout from "../../components/shared/AppLayout";
import { Card } from "../../components/shared/Card";
import { Button } from "../../components/shared/Button";
import { Input, Textarea } from "../../components/shared/Input";
import Modal from "../../components/shared/Modal";
import { Plus, AlertCircle, FolderOpen, X } from "lucide-react";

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
      return "You already have a project. A student can only have one active project.";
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

  const ErrorBanner = ({ message }) => (
    <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-start gap-2">
      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
      <span>{message}</span>
    </div>
  );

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
          iconLeft={<Plus className="h-4 w-4" />}
          onClick={() => setShowModal(true)}
        >
          New Project
        </Button>
      </div>

      {/* Global error */}
      {error && <ErrorBanner message={error} />}

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>

      /* Empty state */
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <FolderOpen className="h-8 w-8 text-primary-400" />
          </div>
          <p className="text-gray-600 font-semibold">No projects found</p>
          <p className="text-gray-400 text-sm mt-1">Create your first project to get started</p>
          <Button
            variant="primary"
            className="mt-4"
            iconLeft={<Plus className="h-4 w-4" />}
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
                    <FolderOpen className="h-5 w-5 text-primary-600" />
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
            {formError && <ErrorBanner message={formError} />}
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
          <Button
            variant="ghost"
            iconLeft={<X className="h-4 w-4" />}
            onClick={closeModal}
            type="button"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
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