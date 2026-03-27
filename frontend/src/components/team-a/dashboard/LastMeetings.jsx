import { Calendar, CheckCheck, Clock } from "lucide-react";

function hasSummary(meeting) {
  const s = meeting?.meetingSummary;
  return typeof s === "string" && s.trim().length > 0;
}

function formatDate(dateValue) {
  if (dateValue == null) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toDateIso(dateValue) {
  if (dateValue == null) return undefined;
  const d = new Date(dateValue);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export default function LastMeetings({ lastMeetings }) {
  const raw = Array.isArray(lastMeetings) ? lastMeetings : [];
  const list = raw.slice(0, 5);
  const isEmpty = list.length === 0;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center gap-2">
        <Calendar
          className="h-4 w-4 shrink-0 text-gray-600"
          aria-hidden
        />
        <h2 className="text-sm font-semibold text-gray-800">Recent Meetings</h2>
      </div>

      {isEmpty ? (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar
            className="h-4 w-4 shrink-0 text-gray-400"
            aria-hidden
          />
          <span>No meetings scheduled yet</span>
        </div>
      ) : (
        <div className="relative">
          <div
            className="absolute bottom-0 left-3 top-0 w-px bg-gray-200"
            aria-hidden
          />
          <ul>
            {list.map((meeting) => {
              const completed = hasSummary(meeting);
              const dateIso = toDateIso(meeting.date);

              return (
                <li
                  key={String(meeting._id ?? meeting.subject)}
                  className="relative pb-6 pl-10 last:pb-0"
                >
                  <span
                    className={`absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm ${
                      completed ? "bg-green-500" : "bg-gray-300"
                    }`}
                    aria-hidden
                  >
                    {completed ? (
                      <CheckCheck className="h-3 w-3 text-white" />
                    ) : (
                      <Clock className="h-3 w-3 text-white" />
                    )}
                  </span>

                  <div className="relative min-h-[4.5rem] pr-24">
                    <time
                      className="mb-1 block text-xs font-semibold text-primary-500"
                      dateTime={dateIso}
                    >
                      {formatDate(meeting.date)}
                    </time>
                    <p className="text-sm font-semibold text-gray-800">
                      {meeting.subject ?? "—"}
                    </p>
                    {meeting.agenda ? (
                      <p className="mt-0.5 line-clamp-2 text-xs text-gray-400">
                        {meeting.agenda}
                      </p>
                    ) : null}
                    <span
                      className={`absolute bottom-0 right-0 rounded-full px-2 py-1 text-xs font-medium ${
                        completed
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {completed ? "Completed" : "Pending"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
