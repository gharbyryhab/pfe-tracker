import { useState } from "react";
import { useParams } from "react-router-dom";
import { useSprints } from "../../hooks/useSprints";
import { getSprintStatus, getSprintProgress, formatDate } from "../../utils/dateUtils";
import AppLayout from "../../components/shared/AppLayout";
import Modal from "../../components/shared/Modal";

const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 bg-gray-50";

export default function SprintsPage() {
  const { projectId } = useParams();
  const { sprints, loading, error, createSprint, updateSprint, deleteSprint } = useSprints(projectId);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [formError, setFormError] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const [createForm, setCreateForm] = useState({ name: "", description: "", startDate: "", endDate: "" });
  const [editForm, setEditForm] = useState({ name: "", description: "", startDate: "", endDate: "" });

  const openDetail = (sprint) => { setSelectedSprint(sprint); setShowDetailModal(true); };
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

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await createSprint(createForm);
      setShowCreateModal(false);
      setCreateForm({ name: "", description: "", startDate: "", endDate: "" });
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await updateSprint(selectedSprint._id, editForm);
      setShowEditModal(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce sprint ?")) return;
    try {
      await deleteSprint(id);
      setShowDetailModal(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <AppLayout title="Project Sprints">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Project Sprints</h2>
        {projectId && (
          <button onClick={() => setShowCreateModal(true)}
            className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
            Create Sprint
          </button>
        )}
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-xl mb-4">{error}</div>}

      {!projectId ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-gray-500 font-medium">Sélectionnez un projet</p>
          <p className="text-gray-400 text-sm mt-1">Accédez aux sprints via la page Projects</p>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : sprints.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-gray-500 font-medium">Aucun sprint trouvé</p>
          <p className="text-gray-400 text-sm mt-1">Créez votre premier sprint</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sprints.map((sprint) => {
            const status = getSprintStatus(sprint.startDate, sprint.endDate);
            const progress = getSprintProgress(sprint.startDate, sprint.endDate);
            return (
              <div key={sprint._id} onClick={() => openDetail(sprint)}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md hover:border-primary-200 transition-all">
                <h3 className="text-lg font-bold text-gray-800 mb-2">{sprint.name}</h3>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                  <span>Start: {formatDate(sprint.startDate)}</span>
                  <span>End: {formatDate(sprint.endDate)}</span>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-sm text-gray-500">Status:</span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`}></span>
                    {status.label}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
                  <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-gray-500">Progress: {progress}% Completed</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Sprint">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <p className="text-red-500 text-sm">{formError}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sprint Name</label>
            <input type="text" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} placeholder="Sprint 1" required className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} rows={3} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" min={today} value={createForm.startDate} onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" min={createForm.startDate || today} value={createForm.endDate} onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })} required className={inputClass} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition">Create Sprint</button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      {selectedSprint && (
        <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} title="Sprint Details">
          <div className="space-y-5">
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-1">{selectedSprint.name}</h3>
              <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-3">
                <span>Start: {formatDate(selectedSprint.startDate)}</span>
                <span>End: {formatDate(selectedSprint.endDate)}</span>
              </div>
              {(() => {
                const s = getSprintStatus(selectedSprint.startDate, selectedSprint.endDate);
                return (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Status:</span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}></span>
                      {s.label}
                    </span>
                  </div>
                );
              })()}
            </div>
            <div>
              <p className="font-semibold text-gray-700 text-sm mb-1">Sprint Description</p>
              <p className="text-sm text-gray-500">{selectedSprint.description || "Pas de description"}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700 text-sm mb-2">Progress</p>
              {(() => {
                const p = getSprintProgress(selectedSprint.startDate, selectedSprint.endDate);
                return (
                  <>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1.5">
                      <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${p}%` }} />
                    </div>
                    <p className="text-xs text-gray-500">Progress: {p}% Completed</p>
                  </>
                );
              })()}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button onClick={() => openEdit(selectedSprint)} className="px-4 py-2 text-sm border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition">Edit Sprint</button>
              <button onClick={() => handleDelete(selectedSprint._id)} className="px-4 py-2 text-sm border border-red-300 text-red-500 rounded-lg hover:bg-red-50 transition">Delete Sprint</button>
              <button onClick={() => setShowDetailModal(false)} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition">Close</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {selectedSprint && (
        <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Sprint">
          <form onSubmit={handleEdit} className="space-y-4">
            {formError && <p className="text-red-500 text-sm">{formError}</p>}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sprint Name</label>
              <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input type="date" min={today} value={editForm.startDate} onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input type="date" min={editForm.startDate || today} value={editForm.endDate} onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} className={inputClass} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition">Cancel</button>
              <button type="submit" className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}
    </AppLayout>
  );
}
