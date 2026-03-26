// components/shared/ConfirmDialog.jsx

import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" closeOnOverlay={!loading}>

      {/* ── Body ───────────────────────────────────────────────── */}
      <Modal.Body className="pt-6 pb-2">
        <div className="flex flex-col items-center text-center gap-3">

          {/* ── Icon ─────────────────────────────────────────────── */}
          <div className="w-12 h-12 rounded-full bg-red-50
            flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>

          {/* ── Text ─────────────────────────────────────────────── */}
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {title}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {description}
            </p>
          </div>

        </div>
      </Modal.Body>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <Modal.Footer>
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={loading}
        >
          {cancelLabel}
        </Button>
        <Button
          variant="danger"
          loading={loading}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </Modal.Footer>

    </Modal>
  );
}