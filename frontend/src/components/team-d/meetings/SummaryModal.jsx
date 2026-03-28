// components/team-d/meetings/SummaryModal.jsx

import { useState,useEffect  } from "react";
import { Modal } from "../../shared/Modal";
import { Textarea } from "../../shared/Input";
import { Button } from "../../shared/Button";

export default function SummaryModal({ isOpen, onClose, onSubmit, loading, meeting }) {
  // ── form state ────────────────────────────────────────────────
 const [summary, setSummary] = useState("");
  const [error, setError]     = useState("");

  // ── réinitialiser le champ quand on change de meeting ────────
  // le modal reste monté entre deux ouvertures → on reset manuellement
  useEffect(() => {
    if (isOpen) {
      setSummary("");
      setError("");
    }
  }, [isOpen]);

  // ── validation ────────────────────────────────────────────────
  // Backend requires min 10 characters for meetingSummary
  const validate = () => {
    if (!summary.trim()) {
      setError("Summary is required");
      return false;
    }
    if (summary.trim().length < 10) {
      setError("Summary must be at least 10 characters");
      return false;
    }
    setError("");
    return true;
  };

  // ── submit handler ────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(summary.trim());
  };

  // ── reset on close ────────────────────────────────────────────
  // On vide le champ quand le modal se ferme
  // pour ne pas garder le texte du meeting précédent
  const handleClose = () => {
    setSummary("");
    setError("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">

      {/* ── Header ─────────────────────────────────────────────── */}
      <Modal.Header
        title="Meeting summary"
        subtitle={meeting?.subject}
        onClose={handleClose}
      />

      {/* ── Body ───────────────────────────────────────────────── */}
      <Modal.Body>
        <form id="summary-form" onSubmit={handleSubmit}>
          <div className="py-2">
            <Textarea
              label="Summary"
              name="meetingSummary"
              required
              rows={5}
              placeholder="Describe what was discussed, decisions made, next steps..."
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                // ── clear error on type ───────────────────────
                if (error) setError("");
              }}
              error={error}
              hint="Minimum 10 characters"
            />
          </div>
        </form>
      </Modal.Body>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <Modal.Footer>
        <Button
          variant="secondary"
          onClick={handleClose}
          disabled={loading}
        >
          Cancel
        </Button>

        {/* ── form attribute links button to form outside DOM ── */}
        <Button
          type="submit"
          form="summary-form"
          variant="primary"
          loading={loading}
        >
          Save summary
        </Button>
      </Modal.Footer>

    </Modal>
  );
}