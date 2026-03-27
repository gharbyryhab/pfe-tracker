// components/team-d/meetings/MeetingDetailModal.jsx

import {
  Calendar, User, BookOpen, FileText,
  CheckSquare, ClipboardList, Pencil,
  Trash2, ClipboardCheck, ShieldCheck,Link
} from "lucide-react";
import { Modal } from "../../shared/Modal";
import { Badge } from "../../shared/Badge";
import { Button } from "../../shared/Button";
import { formatDate } from "../../../utils/dateUtils";
import {Section } from "../../shared/Section";

// ── derive status ─────────────────────────────────────────────────
const getMeetingStatus = (meeting) => {
  if (meeting.meetingSummary) return "validated_meeting";
  const isPast = new Date(meeting.date) < new Date();
  return isPast ? "completed" : "planned";
};


export default function MeetingDetailModal({
  isOpen,
  onClose,
  meeting,
  isStudent,
  onEdit,
  onComplete,
  onDelete,
}) {
  // ── guard : nothing to render if no meeting ───────────────────
  if (!meeting) return null;

  const status = getMeetingStatus(meeting);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">

      {/* ── Header ───────────────────────────────────────────────── */}
      <Modal.Header onClose={onClose}>
        <div className="flex items-start justify-between gap-3 flex-1">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900 truncate">
              {meeting.subject}
            </h2>
            {/* created by row */}
            {meeting.createdBy?.name && !isStudent && (
              <div className="flex items-center gap-1.5 mt-1">
                <User className="h-3.5 w-3.5 text-gray-400" />
                <p className="text-xs text-gray-500">
                  {meeting.createdBy.name}
                </p>
              </div>
            )}
          </div>
          <Badge variant={status} size="md" />
        </div>
      </Modal.Header>

      {/* ── Body ─────────────────────────────────────────────────── */}
      <Modal.Body className="pb-4">
        <div className="flex flex-col gap-5">

          {/* Date */}
          <Section icon={Calendar} label="Date">
            {formatDate(meeting.date)}
          </Section>

          {/* Agenda */}
          <Section icon={ClipboardList} label="Agenda">
            <p className="whitespace-pre-wrap leading-relaxed">
              {meeting.agenda}
            </p>
          </Section>

          {/* Meeting summary — only if it exists */}
          {meeting.meetingSummary && (
            <Section icon={ClipboardCheck} label="Summary">
              <div className="bg-gray-50 rounded-lg p-3 text-sm
                text-gray-700 whitespace-pre-wrap leading-relaxed">
                {meeting.meetingSummary}
              </div>
            </Section>
          )}

          {/* Linked resources section */}
          {(meeting.userStoryId || meeting.taskId || meeting.reportVersionId) && (
            <Section icon={Link} label="Linked to">
              
              <div className="flex flex-wrap gap-2">

                {/* User story */}
                {meeting.userStoryId && !meeting.taskId && (
                  <div className="flex items-center gap-2 bg-violet-50
                    border border-violet-200 rounded-lg px-3 py-2">
                    <BookOpen className="h-4 w-4 text-violet-500 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-violet-700">
                        User Story
                      </p>
                      <p className="text-xs text-violet-600">
                        {meeting.userStoryId.title}
                      </p>
                    </div>
                  </div>
                )}

                {/* Task */}
                {meeting.taskId && (
                  <div className="flex items-center gap-2 bg-blue-50
                    border border-blue-200 rounded-lg px-3 py-2">
                    <CheckSquare className="h-4 w-4 text-blue-500 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-blue-700">
                        Task
                      </p>
                      <p className="text-xs text-blue-600">
                        {meeting.taskId.title}
                      </p>
                    </div>
                  </div>
                )}

                {/* Report version */}
                {meeting.reportVersionId && (
                  <div className="flex items-center gap-2 bg-amber-50
                    border border-amber-200 rounded-lg px-3 py-2">
                    <FileText className="h-4 w-4 text-amber-500 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-amber-700">
                        Report
                      </p>
                      <p className="text-xs text-amber-600">
                        v{meeting.reportVersionId.versionNumber}
                        {meeting.reportVersionId.title &&
                          ` — ${meeting.reportVersionId.title}`}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </Section>
          )}

          {/* Supervisor info — shown for both roles */}
          {meeting.academicSupervisorId?.name && (
            <Section icon={User} label="Academic supervisor">
              {meeting.academicSupervisorId.name}
            </Section>
          )}

        </div>
      </Modal.Body>

      {/* ── Footer : actions differ by role ──────────────────────── */}
      <Modal.Footer>

        {/* ── Student actions ──────────────────────────────────── */}
        {isStudent && (
          <>
            {/* Delete */}
            <Button
              variant="danger"
              size="sm"
              iconLeft={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => { onClose(); onDelete(meeting._id); }}
            >
              Delete
            </Button>

            {/* Add summary — only if not done yet */}
            {!meeting.meetingSummary && (
              <Button
                variant="secondary"
                size="sm"
                iconLeft={<ClipboardCheck className="h-3.5 w-3.5" />}
                onClick={() => { onClose(); onComplete(meeting); }}
              >
                Add summary
              </Button>
            )}

            {/* Edit */}
            <Button
              variant="primary"
              size="sm"
              iconLeft={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => { onClose(); onEdit(meeting); }}
            >
              Edit
            </Button>
          </>
        )}

        {/* ── Supervisor action ─────────────────────────────────── */}
        {!isStudent && (
          <Button
            variant="success"
            size="sm"
            iconLeft={<ShieldCheck className="h-3.5 w-3.5" />}
            onClick={() => {}}
          >
            Validate
          </Button>
        )}

      </Modal.Footer>
    </Modal>
  );
}