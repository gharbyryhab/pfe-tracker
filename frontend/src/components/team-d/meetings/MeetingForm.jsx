// components/team-d/meetings/MeetingForm.jsx

import { useState } from "react";
import { Input, Textarea, DateInput } from "../../shared/Input";
import { Button } from "../../shared/Button";
import { Modal } from "../../shared/Modal";
import ResourceSelect from "../../shared/ResourceSelect";
import { useMeetingResources } from "../../../hooks/team-d/useMeetingResources";
import { Alert } from "../../shared/Alert";

// ── helper : convertit une date ISO en "yyyy-MM-dd" ──────────────
const toDateInputValue = (isoDate) => {
  if (!isoDate) return "";
  return new Date(isoDate).toISOString().split("T")[0];
};

export default function MeetingForm({ meeting, onSubmit, onClose, loading, apiError, onClearError }) {  const isEditing = Boolean(meeting);

  // ── chargement des ressources (sprints + report versions) ─────
  const {
    sprints,
    reportVersions,
    loading: resourcesLoading,
    getUserStoriesForSprint,
    getTasksForUserStory,
  } = useMeetingResources();

  // ── état du formulaire ────────────────────────────────────────
  const [form, setForm] = useState({
    subject:         meeting?.subject                          ?? "",
    date:            toDateInputValue(meeting?.date)           ?? "",
    agenda:          meeting?.agenda                          ?? "",
    meetingSummary:  meeting?.meetingSummary                  ?? "",
    // liaisons optionnelles
    sprintId:        meeting?.sprintId?._id                   ?? null,
    userStoryId:     meeting?.userStoryId?._id                ?? null,
    taskId:          meeting?.taskId?._id                     ?? null,
    reportVersionId: meeting?.reportVersionId?._id            ?? null,
  });

  // ── erreurs de validation ─────────────────────────────────────
  const [errors, setErrors] = useState({});

  // ── mode actif : "sprint" | "report" | null ───────────────────
  // Détermine quel groupe de selects est affiché.
  // On initialise depuis le meeting existant si édition.
  const [activeMode, setActiveMode] = useState(() => {
    if (meeting?.sprintId)        return "sprint";
    if (meeting?.reportVersionId) return "report";
    return null;
  });


  // ── handler générique pour les champs texte ───────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

// ── handler pour les ResourceSelect ──────────────────────────
// le reset des champs enfants est géré ici directement
// pour éviter les useEffect qui s'exécutent aussi au montage
const handleSelectChange = (name, value) => {
  setForm((prev) => {
    const updated = { ...prev, [name]: value };
    // si sprint change → reset user story et task
    if (name === "sprintId")    { updated.userStoryId = null; updated.taskId = null; }
    // si user story change → reset task
    if (name === "userStoryId") { updated.taskId = null; }
    return updated;
  });
  setErrors((prev) => ({ ...prev, [name]: "" }));
};

  // ── basculer vers le mode "sprint" ────────────────────────────
  // Vide les champs report en même temps
  const handleEnableSprintMode = () => {
    setActiveMode("sprint");
    setForm((prev) => ({
      ...prev,
      reportVersionId: null,
    }));
  };

  // ── basculer vers le mode "report" ────────────────────────────
  // Vide les champs sprint en même temps
  const handleEnableReportMode = () => {
    setActiveMode("report");
    setForm((prev) => ({
      ...prev,
      sprintId:    null,
      userStoryId: null,
      taskId:      null,
    }));
  };

  // ── désactiver le mode courant (tout déselectionner) ──────────
  const handleDisableMode = () => {
    setActiveMode(null);
    setForm((prev) => ({
      ...prev,
      sprintId:        null,
      userStoryId:     null,
      taskId:          null,
      reportVersionId: null,
    }));
  };

  // ── validation ────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!form.subject.trim()) {
      newErrors.subject = "Subject is required";
    } else if (form.subject.trim().length < 3) {
      newErrors.subject = "Subject must be at least 3 characters long";
    }

    if (!form.date) {
      newErrors.date = "Date is required";
    } else if (new Date(form.date) < new Date() && !isEditing) {
      newErrors.date = "Date must be in the future";
    }

    if (!form.agenda.trim()) {
      newErrors.agenda = "Agenda is required";
    } else if (form.agenda.trim().length < 10) {
      newErrors.agenda = "Agenda must be at least 10 characters long";
    }

    // si sprint est choisi, user story devient obligatoire
    if (form.sprintId && !form.userStoryId) {
      newErrors.userStoryId = "User story is required when a sprint is selected";
    }

    // si taskId est fourni, userStoryId est obligatoire
    if (form.taskId && !form.userStoryId) {
      newErrors.userStoryId = "User story is required when a task is selected";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── soumission ────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      subject: form.subject.trim(),
      date:    new Date(form.date).toISOString(),
      agenda:  form.agenda.trim(),
      // champs optionnels : envoyés seulement s'ils ont une valeur
      ...(form.meetingSummary && {
        meetingSummary: form.meetingSummary.trim(),
      }),
      // liaisons : toujours envoyées (null réinitialise côté backend)
      sprintId:        form.sprintId        || null,
      userStoryId:     form.userStoryId     || null,
      taskId:          form.taskId          || null,
      reportVersionId: form.reportVersionId || null,
    };

    onSubmit(payload);
  };

  // ── listes dérivées pour les selects cascadants ───────────────
  const userStories = getUserStoriesForSprint(form.sprintId);
  const tasks       = getTasksForUserStory(form.sprintId, form.userStoryId);
  console.log("sprints", sprints);
  console.log("userStories", userStories);
  console.log("tasks", tasks);
  console.log("form.sprintId", form.sprintId);
  console.log("form.userStoryId", form.userStoryId);
  return (
    <>
      {/* ── Header ─────────────────────────────────────────────── */}
      <Modal.Header
        title={isEditing ? "Edit Meeting" : "New Meeting"}
        subtitle={isEditing ? "Update meeting details" : "Schedule a new meeting"}
        onClose={onClose}
      />
      {/* ── Erreur API — affichée dans le modal pour rester visible ── */}
      {apiError && (
        <div className="px-6 pt-2">
          <Alert
            message={apiError}
            mode="inline"
            variant="error"
            onClose={onClearError}
          />
        </div>
      )}

      {/* ── Body ───────────────────────────────────────────────── */}
      <Modal.Body>
        <form id="meeting-form" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4 py-2">

            {/* Subject */}
            <Input
              label="Subject"
              name="subject"
              required
              placeholder="e.g. Sprint review, Progress meeting..."
              value={form.subject}
              onChange={handleChange}
              error={errors.subject}
            />

            {/* Date */}
            <DateInput
              label="Meeting Date"
              name="date"
              required
              value={form.date}
              onChange={handleChange}
              error={errors.date}
            />

            {/* Agenda */}
            <Textarea
              label="Agenda"
              name="agenda"
              required
              rows={3}
              placeholder="Topics to be discussed during the meeting..."
              value={form.agenda}
              onChange={handleChange}
              error={errors.agenda}
              hint="Minimum 10 characters"
            />

            {/* Summary — optionnel */}
            <Textarea
              label="Summary"
              name="meetingSummary"
              rows={3}
              placeholder="Summary of what was discussed... (optional)"
              value={form.meetingSummary}
              onChange={handleChange}
              error={errors.meetingSummary}
            />

            {/* ── Divider ──────────────────────────────────────── */}
            <div className="border-t border-gray-100 pt-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                Link to a resource (optional)
              </p>

              {/* ── Boutons de sélection du mode ─────────────── */}
              {/* Affichés seulement si aucun mode n'est actif */}
              {activeMode === null && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleEnableSprintMode}
                    className="flex-1 py-2 px-3 rounded-lg border border-dashed
                      border-gray-300 text-sm text-gray-500
                      hover:border-primary-400 hover:text-primary-600
                      hover:bg-primary-50 transition-colors duration-150"
                  >
                    + Link to a Sprint / User Story / Task
                  </button>
                  <button
                    type="button"
                    onClick={handleEnableReportMode}
                    className="flex-1 py-2 px-3 rounded-lg border border-dashed
                      border-gray-300 text-sm text-gray-500
                      hover:border-primary-400 hover:text-primary-600
                      hover:bg-primary-50 transition-colors duration-150"
                  >
                    + Link to a Report Version
                  </button>
                </div>
              )}

              {/* ── Mode sprint : 3 selects cascadants ───────── */}
              {activeMode === "sprint" && (
                <div className="flex flex-col gap-3">

                  {/* En-tête du groupe + bouton désactiver */}
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-gray-600">
                      Sprint / User Story / Task
                    </p>
                    <button
                      type="button"
                      onClick={handleDisableMode}
                      className="text-xs text-gray-400 hover:text-red-500
                        transition-colors duration-150"
                    >
                      Remove link
                    </button>
                  </div>

                  {/* On attend que les ressources soient chargées
                      pour que ResourceSelect reçoive les options dès son montage
                      et puisse afficher le label de la valeur pré-sélectionnée */}
                  {resourcesLoading ? (
                    <div className="flex items-center gap-2 text-sm text-gray-400 py-2">
                      <div className="animate-spin h-4 w-4 rounded-full border-2
                        border-gray-200 border-t-gray-400" />
                      Loading resources...
                    </div>
                  ) : (
                    <>
                      {/* Sprint */}
                      <ResourceSelect
                        label="Sprint"
                        fetchFn={() => Promise.resolve(sprints)}
                        labelKey="name"
                        placeholder="Select a sprint..."
                        value={form.sprintId}
                        onChange={(id) => handleSelectChange("sprintId", id)}
                      />
                      {errors.sprintId && (
                        <p className="text-xs text-red-500">{errors.sprintId}</p>
                      )}

                      {/* User Story — visible seulement si un sprint est choisi */}
                      {form.sprintId && (
                        <div className="flex flex-col gap-1.5">
                          <label className="text-sm font-medium text-gray-700">
                            User Story <span className="text-red-500 ml-0.5">*</span>
                          </label>
                          <ResourceSelect
                            items={userStories}
                            labelKey="title"
                            placeholder="Select a user story..."
                            value={form.userStoryId}
                            onChange={(id) => handleSelectChange("userStoryId", id)}
                          />
                          {errors.userStoryId && (
                            <p className="text-xs text-red-500 flex items-center gap-1">
                              {errors.userStoryId}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Task — visible seulement si une user story est choisie */}
                      {form.userStoryId && (
                        <ResourceSelect
                          items={tasks}
                          label="Task"
                          labelKey="title"
                          placeholder="Select a task... (optional)"
                          value={form.taskId}
                          onChange={(id) => handleSelectChange("taskId", id)}
                        />
                      )}
                    </>
                  )}

                </div>
              )}
              {/* ── Mode report : 1 select ────────────────────── */}
              {activeMode === "report" && (
                <div className="flex flex-col gap-3">

                  {/* En-tête du groupe + bouton désactiver */}
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-gray-600">
                      Report Version
                    </p>
                    <button
                      type="button"
                      onClick={handleDisableMode}
                      className="text-xs text-gray-400 hover:text-red-500
                        transition-colors duration-150"
                    >
                      Remove link
                    </button>
                  </div>

                  {/* On attend que les ressources soient chargées */}
                  {resourcesLoading ? (
                    <div className="flex items-center gap-2 text-sm text-gray-400 py-2">
                      <div className="animate-spin h-4 w-4 rounded-full border-2
                        border-gray-200 border-t-gray-400" />
                      Loading resources...
                    </div>
                  ) : (
                    <ResourceSelect
                      label="Report Version"
                      fetchFn={() => Promise.resolve(reportVersions)}
                      labelKey="title"
                      placeholder="Select a report version..."
                      value={form.reportVersionId}
                      onChange={(id) => handleSelectChange("reportVersionId", id)}
                    />
                  )}

                </div>
              )}

            </div>

          </div>
        </form>
      </Modal.Body>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="meeting-form"
          variant="primary"
          loading={loading}
        >
          {isEditing ? "Save" : "Create Meeting"}
        </Button>
      </Modal.Footer>
    </>
  );
}