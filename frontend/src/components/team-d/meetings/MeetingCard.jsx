// components/team-d/meetings/MeetingCard.jsx

import { User,Calendar, BookOpen, FileText, CheckSquare , ClipboardList } from "lucide-react";
import { Card } from "../../shared/Card";
import { Badge } from "../../shared/Badge";
import { formatDate } from "../../../utils/dateUtils";
import {Section } from "../../shared/Section";

// ── derive status from meeting data ──────────────────────────────
const getMeetingStatus = (meeting) => {
  const isPast = new Date(meeting.date) < new Date();
  if (isPast && meeting.isContentValidated)  return "meeting_done";
  if (isPast && !meeting.isContentValidated) return "meeting_missed";
  if (!isPast && meeting.isContentValidated) return "meeting_validated";
  return "meeting_planned";
};

export default function MeetingCard({ meeting, isStudent  , onClick }) {
  const status = getMeetingStatus(meeting);

  const LinkedTo = ({ icon: Icon, children  , color}) => ( 
  <span className={`inline-flex items-center gap-1 text-sm
              bg-${color}-50 text-${color}-700 border border-${color}-200
              px-3 py-1 rounded-full font-medium`}> 
        <Icon className="h-3.5 w-3.5 flex-shrink-0" /> 
        <span className="truncate"> {children} </span> 
  </span> );

  return (
    // ── interactive variant makes the whole card clickable ───────
    <Card
      variant="interactive"
      onClick={() => onClick(meeting)}
      className="flex flex-col gap-0"
    >
      {/* ── Header : subject + status badge ─────────────────────── */}
      <Card.Header>
        <div className="flex-1 min-w-0">
          <Card.Title className="truncate pr-2 line-clamp-1">
            {meeting.subject}
          </Card.Title>
            

          {/* created by row */}
          <Card.Subtitle className="flex items-center gap-1.5 mt-1 text-gray-500">
                <Calendar className="h-3.5 w-3.5 text-gray-500" />
              {formatDate(meeting.date)}
          </Card.Subtitle>
        </div>
        <Badge variant={status} />
      </Card.Header>

      <Card.Body>

        {/* ── Agenda (truncated) ───────────────────────────────── */}
        
        <Section icon={ClipboardList}  direction="row"  >
          <p className="line-clamp-1 text-gray-500">
            {meeting.agenda}
            
          </p>
        </Section>

        {/* ── Linked resources badges ──────────────────────────── */}
        {/* Logic :
            - userStoryId present + taskId null  → show US badge
            - taskId present                     → show Task badge
            - reportVersionId present            → show Report badge
            Each badge shows the resource name truncated            */}
        <div className="flex flex-wrap gap-1.5  mt-2">

          {/* User story badge — only if linked and no task */}
          {meeting.userStoryId && !meeting.taskId && (
              <LinkedTo icon={BookOpen} color="violet">
                US: {meeting.userStoryId.title}
              </LinkedTo>
          )}

          {/* Task badge — shown when task is linked */}
          {meeting.taskId && (
              <LinkedTo icon={CheckSquare} color="blue">
                Task: {meeting.taskId.title}
              </LinkedTo>
            
          )}

          {/* Report version badge */}
          {meeting.reportVersionId && (
            <LinkedTo icon={FileText} color="green">
              Report v°{meeting.reportVersionId.versionNumber}
            </LinkedTo>
          )}

        </div>
      </Card.Body>
    </Card>
  );
}