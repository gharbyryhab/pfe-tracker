import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProjects } from "../../hooks/useProjects";
import AppLayout from "../../components/shared/AppLayout";
import Card from "../../components/shared/Card";
import Button from "../../components/shared/Button";
import Input from "../../components/shared/Input";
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
    if (!message) return "Une erreur est survenue";
    if (message.toLowerCase().includes("conflict") || message.includes("409") || message.includes("already"))
      return "⚠️ Vous avez déjà un projet. Un étudiant ne peut avoir qu'un seul projet actif.";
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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Mes Projets</h2>
        <Button onClick={() => setShowModal(true)}>+ Nouveau projet</Button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">Aucun projet trouvé</p>
          <p className="text-gray-400 text-sm mt-1">Créez votre premier projet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Card key={p._id} onClick={() => navigate(`/projects/${p._id}/sprints`)}>
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h18M3 12h18M3 17h18" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{p.title}</h3>
              <p className="text-sm text-gray-400">{p.description || "Pas de description"}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={closeModal} title="Créer un projet">
        <form onSubmit={handleCreate} className="space-y-4">

          {formError && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-start gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{formError}</span>
            </div>
          )}

          <Input
            label="Titre"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Titre du projet"
            required
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description (optionnelle)"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeModal} type="button">
              Annuler
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Création..." : "Créer"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}