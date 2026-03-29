import {
  GitCommitHorizontal,
  Users,
  BadgeCheck,
  BadgeX,
  FileText,
} from "lucide-react";
import { resolveJournalEventInstant } from "@/lib/journalEventInstant";

const TYPE_CONFIG = {
  status_change: {
    dot: "bg-blue-500",
    border: "border-l-4 border-l-blue-400",
    bg: "bg-blue-50",
    Icon: GitCommitHorizontal,
    iconClass: "text-blue-500",
    label: "Status Update",
  },
  meeting: {
    dot: "bg-violet-500",
    border: "border-l-4 border-l-violet-400",
    bg: "bg-violet-50",
    Icon: Users,
    iconClass: "text-violet-500",
    label: "Meeting",
  },
  report: {
    dot: "bg-amber-500",
    border: "border-l-4 border-l-amber-400",
    bg: "bg-amber-50",
    Icon: FileText,
    iconClass: "text-amber-500",
    label: "Report Uploaded",
  },
};

const STATUS_PILL = {
  TODO: "bg-gray-100 text-gray-600",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  INPROGRESS: "bg-blue-100 text-blue-700",
  STANDBY: "bg-amber-100 text-amber-700",
  DONE: "bg-green-100 text-green-700",
};

function normalizeStatusKey(s) {
  if (s == null || s === "") return null;
  if (s === "INPROGRESS") return "IN_PROGRESS";
  return s;
}

function statusPillClass(status) {
  const key = normalizeStatusKey(status);
  if (!key) return null;
  return STATUS_PILL[key] ?? "bg-gray-100 text-gray-600";
}

function formatStatusLabel(status) {
  const key = normalizeStatusKey(status);
  if (!key) return "";
  if (key === "IN_PROGRESS") return "In progress";
  return key.replace(/_/g, " ");
}

function formatEventDateTime(dateValue) {
  if (dateValue == null || dateValue === "") return "";
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function validationConfig(ok) {
  if (ok) {
    return {
      dot: "bg-green-500",
      border: "border-l-4 border-l-green-400",
      bg: "bg-green-50",
      Icon: BadgeCheck,
      iconClass: "text-green-500",
      label: "Validated",
    };
  }
  return {
    dot: "bg-red-500",
    border: "border-l-4 border-l-red-400",
    bg: "bg-red-50",
    Icon: BadgeX,
    iconClass: "text-red-500",
    label: "Rejected",
  };
}

function hasMeetingSummary(data) {
  const s = data?.meetingSummary;
  return typeof s === "string" && s.trim().length > 0;
}

export default function EventCard({ event }) {
  const { type, data = {} } = event ?? {};
  const dateTimeStr = formatEventDateTime(
    resolveJournalEventInstant(event ?? {})
  );

  if (type === "validation") {
    const ok = data.status === true;
    const cfg = validationConfig(ok);
    const Icon = cfg.Icon;

    return (
      <div
        className={`mb-3 rounded-xl border border-gray-100 p-5 shadow-sm ${cfg.border} ${cfg.bg}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${cfg.dot}`}
              aria-hidden
            />
            <Icon className={`h-5 w-5 shrink-0 ${cfg.iconClass}`} aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-800">
              {cfg.label}
            </span>
          </div>
          <span className="shrink-0 text-right text-xs font-medium leading-snug text-gray-600">
            {dateTimeStr}
          </span>
        </div>
        <div className="mt-4">
          <p className="text-base font-semibold text-gray-900">
            {ok ? "Task validated" : "Task rejected"}
          </p>
          {data.comment ? (
            <p className="mt-1.5 text-sm italic text-gray-600">{data.comment}</p>
          ) : null}
        </div>
      </div>
    );
  }

  const cfg = TYPE_CONFIG[type] ?? {
    dot: "bg-gray-400",
    border: "border-l-4 border-l-gray-300",
    bg: "bg-gray-50",
    Icon: GitCommitHorizontal,
    iconClass: "text-gray-500",
    label: String(type || "Event"),
  };

  const Icon = cfg.Icon;

  return (
    <div
      className={`mb-3 rounded-xl border border-gray-100 p-5 shadow-sm ${cfg.border} ${cfg.bg}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${cfg.dot}`}
            aria-hidden
          />
          <Icon className={`h-5 w-5 shrink-0 ${cfg.iconClass}`} aria-hidden />
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-800">
            {cfg.label}
          </span>
        </div>
        <span className="shrink-0 text-right text-xs font-medium leading-snug text-gray-600">
          {dateTimeStr}
        </span>
      </div>

      <div className="mt-4">
        {type === "status_change" && (
          <>
            <p className="text-base font-semibold text-gray-900">
              {data.taskTitle ?? "—"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {(() => {
                const from = normalizeStatusKey(data.fromStatus);
                const fromCls = statusPillClass(data.fromStatus);
                const toCls = statusPillClass(data.toStatus);
                const showFrom = from != null && fromCls;
                return (
                  <>
                    {showFrom ? (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${fromCls}`}
                      >
                        {formatStatusLabel(data.fromStatus)}
                      </span>
                    ) : null}
                    {showFrom ? (
                      <span className="text-sm text-gray-400" aria-hidden>
                        →
                      </span>
                    ) : null}
                    {toCls ? (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${toCls}`}
                      >
                        {formatStatusLabel(data.toStatus)}
                      </span>
                    ) : null}
                  </>
                );
              })()}
            </div>
            {data.reason ? (
              <p className="mt-2 text-sm italic text-gray-500">{data.reason}</p>
            ) : null}
          </>
        )}

        {type === "meeting" && (
          <>
            <p className="text-base font-semibold text-gray-900">
              {data.subject ?? "—"}
            </p>
            {data.agenda ? (
              <p className="mt-1.5 line-clamp-2 text-sm text-gray-600">
                {data.agenda}
              </p>
            ) : null}
            <div className="mt-2">
              {hasMeetingSummary(data) ? (
                <span className="inline-block rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                  Completed
                </span>
              ) : (
                <span className="inline-block rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                  Pending
                </span>
              )}
            </div>
          </>
        )}

        {type === "report" && (
          <>
            <p className="text-base font-semibold text-gray-900">
              {data.title ?? "—"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                Version {data.versionNumber ?? "—"}
              </span>
            </div>
            {data.fileName ? (
              <p className="mt-1.5 text-sm text-gray-500">{data.fileName}</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
