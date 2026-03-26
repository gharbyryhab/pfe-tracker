// components/team-d/meetings/MeetingForm.jsx

import { useState } from "react";
import { Input, Textarea, DateInput } from "../../shared/Input";
import { Button } from "../../shared/Button";
import { Modal } from "../../shared/Modal";

// ── helper : convertit une date ISO en format "yyyy-MM-dd" ───────
// Le champ <input type="date"> attend ce format précis.
// "2025-06-15T10:00:00.000Z" → "2025-06-15"
const toDateInputValue = (isoDate) => {
  if (!isoDate) return "";
  return new Date(isoDate).toISOString().split("T")[0];
};

export default function MeetingForm({ meeting, onSubmit, onClose, loading }) {
  // ── mode du formulaire ────────────────────────────────────────
  // Si meeting est fourni → modification, sinon → création
  const isEditing = Boolean(meeting);

  // ── état du formulaire ────────────────────────────────────────
  const [form, setForm] = useState({
    subject:        meeting?.subject        ?? "",
    date:           toDateInputValue(meeting?.date) ?? "",
    agenda:         meeting?.agenda         ?? "",
    meetingSummary: meeting?.meetingSummary ?? "",
  });

  // ── état des erreurs de validation ───────────────────────────
  const [errors, setErrors] = useState({});

  // ── handler générique pour tous les champs ───────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ── validation côté client ────────────────────────────────────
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
      ...(form.meetingSummary && {
        meetingSummary: form.meetingSummary.trim(),
      }),
    };

    onSubmit(payload);
  };

  return (
    <>
      {/* ── Header ─────────────────────────────────────────────── */}
      <Modal.Header
        title={isEditing ? "Edit Meeting" : "New Meeting"}
        subtitle={
          isEditing
            ? "Update meeting details"
            : "Schedule a new meeting"
        }
        onClose={onClose}
      />

      {/* ── Body : les champs ──────────────────────────────────── */}
      <Modal.Body>
        <form id="meeting-form" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4 py-2">

            {/* Sujet */}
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

            {/* Compte-rendu — optionnel, visible en mode édition */}
            <Textarea
              label="Summary"
              name="meetingSummary"
              rows={3}
              placeholder="Summary of what was discussed... (optional)"
              value={form.meetingSummary}
              onChange={handleChange}
              error={errors.meetingSummary}
            />

          </div>
        </form>
      </Modal.Body>

      {/* ── Footer : actions ───────────────────────────────────── */}
      <Modal.Footer>
        {/* Annuler — ferme le modal sans rien envoyer */}
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        {/* Soumettre */}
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