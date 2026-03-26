// components/team-d/meetings/MeetingCard.jsx

import { Calendar, FileText, Pencil, Trash2, ClipboardCheck } from "lucide-react";
import { Card } from "../../shared/Card";
import { Badge } from "../../shared/Badge";
import { Button } from "../../shared/Button";
import { formatDate } from "../../../utils/dateUtils";

// ── helper: determines meeting status ──────
const getMeetingStatus = (meeting) => {
  if (meeting.meetingSummary) return "validated_meeting";
  const isPast = new Date(meeting.date) < new Date();
  return isPast ? "completed" : "planned";
};

export default function MeetingCard({
  meeting,
  isStudent,
  onEdit,
  onComplete,
  onDelete,
}) {
  const status = getMeetingStatus(meeting);

  return (
    <Card variant="default">
      <Card.Header>
        <div>
          <Card.Title>{meeting.subject}</Card.Title>
          <Card.Subtitle>Created by {meeting.createdBy?.name}</Card.Subtitle>
        </div>
        <Badge variant={status} />
      </Card.Header>

      <Card.Body>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <Calendar className="h-4 w-4 flex-shrink-0" />
          <span>{formatDate(meeting.date)}</span>
        </div>

        <div className="mb-3">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
            Agenda
          </p>
          <p className="text-sm text-gray-700 line-clamp-2">
            {meeting.agenda}
          </p>
        </div>

        {meeting.meetingSummary && (
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <FileText className="h-3.5 w-3.5 text-gray-400" />
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Summary
              </p>
            </div>
            <p className="text-sm text-gray-700 line-clamp-3">
              {meeting.meetingSummary}
            </p>
          </div>
        )}

        {(meeting.userStoryId || meeting.taskId || meeting.reportVersionId) && (
          <div className="flex flex-wrap gap-2 mt-3">
            {meeting.userStoryId && (
              <span className="text-xs bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md">
                US: {meeting.userStoryId.title}
              </span>
            )}
            {meeting.taskId && (
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md">
                Task: {meeting.taskId.title}
              </span>
            )}
            {meeting.reportVersionId && (
              <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md">
                Report v{meeting.reportVersionId.versionNumber}
              </span>
            )}
          </div>
        )}
      </Card.Body>

      {isStudent && (
        <Card.Footer>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => onEdit(meeting)}
            >
              Edit
            </Button>

            {!meeting.meetingSummary && (
              <Button
                variant="secondary"
                size="sm"
                iconLeft={<ClipboardCheck className="h-3.5 w-3.5" />}
                onClick={() => onComplete(meeting)}
              >
                Add Summary
              </Button>
            )}

            <Button
              variant="danger"
              size="sm"
              iconLeft={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => onDelete(meeting._id)}
            >
              Delete
            </Button>
          </div>
        </Card.Footer>
      )}
    </Card>
  );
}