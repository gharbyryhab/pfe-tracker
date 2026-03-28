// components/team-d/meetings/MeetingDetailModal.jsx

import {
  Calendar, User, BookOpen, FileText,
  CheckSquare, ClipboardList, Pencil,
  Trash2, ClipboardCheck, ShieldCheck,Link , Mail 
} from "lucide-react";
import { Modal } from "../../shared/Modal";
import { Badge } from "../../shared/Badge";
import { Button } from "../../shared/Button";
import { formatDate } from "../../../utils/dateUtils";
import {Section } from "../../shared/Section";
import { useAuthStore } from "../../../store/authStore";
import { BASE_SERVER_URL } from "../../../constants";
import { useState } from "react";
import Alert from "../../shared/Alert";
import Toast from "../../shared/Toast";



// ── derive status ─────────────────────────────────────────────────
const getMeetingStatus = (meeting) => {
  const isPast = new Date(meeting.date) < new Date();
  if (isPast && meeting.isContentValidated)  return "meeting_done";
  if (isPast && !meeting.isContentValidated) return "meeting_missed";
  if (!isPast && meeting.isContentValidated) return "meeting_validated";
  return "meeting_planned";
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
  const { user, token } = useAuthStore();
  const [feedback, setFeedback] = useState(null);
  const [toast, setToast] = useState(null);


 const handleValidation = async (meeting, isValid) => {
  if (!meeting || !token || !user) return;

  try {
    if (user.role !== "academic_supervisor") {
      throw new Error("You are not allowed to validate this");
    }

    const endpoint = `${BASE_SERVER_URL}/api/validations`;

    const body = {
      isValid,
      meetingId: meeting._id,
      studentId: meeting.createdBy?._id,
      comment: isValid
        ? "Validated from meeting"
        : "Rejected: Needs rework",
    };

    if (meeting.taskId?._id) {
      body.taskId = meeting.taskId._id;
    } else if (meeting.userStoryId?._id) {
      body.userStoryId = meeting.userStoryId._id;
    } else if (meeting.reportVersionId?._id) {
      body.reportVersionId = meeting.reportVersionId._id;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      //  backend error message
      const backendMessage =
        data?.error?.message ||
        data?.message ||
        "Validation failed";

      setFeedback({
        type: "error",
        message: backendMessage,
      });

      return;
    }

    //  success message from backend if exists
    setToast({
        message: data?.message || "Validation successful",
        type: "success",
      });


    setTimeout(() => {
      onClose();
    }, 1500);

  } catch (err) {
    setFeedback({
      type: "error",
      message: err.message,
    });
  }
};

  const LinkedTo = ({ icon: Icon, children  , color}) => ( 
  <span className={`inline-flex items-center gap-1 text-sm
              bg-${color}-50 text-${color}-700 border border-${color}-200
              px-3 py-1 rounded-full font-medium`}> 
        <Icon className="h-3.5 w-3.5 flex-shrink-0" /> 
        <span className="truncate"> {children} </span> 
  </span> );

  const InfoCard = ({ icon: Icon, title, children, color = 'violet' }) => {
  // Static mapping for all colors
  const getColorClasses = () => {
    switch(color) {
      case 'green':
        return {
          container: 'bg-green-50 border-green-200',
          icon: 'text-green-500',
          title: 'text-green-700',
          content: 'text-green-600'
        };
      case 'violet':
        return {
          container: 'bg-violet-50 border-violet-200',
          icon: 'text-violet-500',
          title: 'text-violet-700',
          content: 'text-violet-600'
        };
      case 'blue':
        return {
          container: 'bg-blue-50 border-blue-200',
          icon: 'text-blue-500',
          title: 'text-blue-700',
          content: 'text-blue-600'
        };
      default:
        return {
          container: 'bg-gray-50 border-gray-200',
          icon: 'text-gray-500',
          title: 'text-gray-700',
          content: 'text-gray-600'
        };
    }
  };

  const classes = getColorClasses();
  console.log("meeting in modal", meeting);
  return (
    <div className={`flex flex-col gap-1 ${classes.container} rounded-lg px-3 py-2 w-full`}>
      {/* Top row with icon and title */}
      <div className="flex items-center w-full gap-2">
        {Icon && <Icon className={`h-4 w-4 ${classes.icon} flex-shrink-0`} />}
        {title && <p className={`text-sm font-medium ${classes.title}`}>{title}</p>}
      </div>

      {/* Subtext */}
      <div className="flex items-start gap-2">
        <p className={`text-sm font-medium ${classes.content}`}>Title :</p>
        <p className={`break-words flex-1 text-sm ${classes.content}`}>{children}</p>
      </div>
    </div>
  );
};

  const status = getMeetingStatus(meeting);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">

        {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* ── Header ───────────────────────────────────────────────── */}
      <Modal.Header onClose={onClose}>
        <div className="flex items-start justify-between gap-3 flex-1">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900 truncate">
              {meeting.subject}
            </h2>
            {/* created by row */}
            { meeting.createdBy?.name && !isStudent && (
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

          {feedback && (
  <Alert
    mode="inline"
    variant={feedback.type}
    message={feedback.message}
    onClose={() => setFeedback(null)}
  />
)}

          {/* Date */}
          <Section icon={Calendar} label="Date">
            {formatDate(meeting.date)}
          </Section>

          {/* Agenda */}
          <Section icon={ClipboardList} label="Agenda">
            <p className=" border border-gray-200 rounded-md px-3 py-2  w-[100%] whitespace-pre-wrap leading-relaxed">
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

                

                {/* Task */}
                {meeting.taskId && (

                    <InfoCard icon={CheckSquare} title="Task" color="blue">
                      {meeting.taskId.title} of <span className="font-medium "><br/> User Story :</span> {meeting.userStoryId.title}  , of 
                      <br/> <span className="font-medium">Sprint :</span> {meeting.sprintId.name }
                    </InfoCard>
                )}
                
                {/* User story */}
                {meeting.userStoryId && !meeting.taskId && (

                  <InfoCard icon={BookOpen} title="User Story" color="violet">
                    {meeting.userStoryId.title}  , of 
                      <br/> <span className="font-medium">Sprint :</span> {meeting.sprintId.name }
                  </InfoCard>
                )}

                {/* Report version */}
                {meeting.reportVersionId && (
                  <InfoCard icon={FileText} title="Report" color="green">
                      v°{meeting.reportVersionId.versionNumber}
                      {meeting.reportVersionId.title &&
                        ` — ${meeting.reportVersionId.title}`}
                    </InfoCard>
                )}

              </div>
            </Section>
          )}

          {/* Supervisor info — shown for both roles */}
          {isStudent && meeting.academicSupervisorId?.name && (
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
       {!isStudent && user?.role === "academic_supervisor" && (
  <div className="flex gap-2">

    {/* Validate */}
    <Button
      variant="success"
      size="sm"
      iconLeft={<ShieldCheck className="h-3.5 w-3.5" />}
      onClick={() => handleValidation(meeting, true)}
    >
      Validate
    </Button>

    {/* Invalidate */}
    <Button
      variant="danger"
      size="sm"
      iconLeft={<ShieldCheck className="h-3.5 w-3.5" />}
      onClick={() => handleValidation(meeting, false)}
    >
      Invalidate
    </Button>

  </div>
)}

      </Modal.Footer>
    </Modal>
  );
}