function formatMeetingLine(dateValue) {
  if (dateValue == null) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  const h = d.getHours();
  const m = d.getMinutes();
  const s = d.getSeconds();
  const ms = d.getMilliseconds();
  const isMidnight =
    h === 0 && m === 0 && s === 0 && ms === 0;

  if (isMidnight) {
    return `Meeting day: ${d.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`;
  }

  return `Meeting time ${d.toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })}`;
}

export default function UpcomingMeetings({ lastMeetings }) {
  const raw = Array.isArray(lastMeetings) ? lastMeetings : [];
  const list = raw.slice(0, 3);

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-400">
        Upcoming Meetings
      </h2>
      {list.length === 0 ? (
        <p className="flex-1 text-sm text-gray-400">No meetings scheduled</p>
      ) : (
        <ul className="min-h-0 flex-1">
          {list.map((meeting) => (
            <li
              key={String(meeting._id ?? meeting.subject)}
              className="mb-2 rounded-lg border-l-4 border-primary-400 bg-white px-3 py-2.5 last:mb-0"
            >
              <p className="text-sm font-semibold text-gray-800">
                {meeting.subject ?? "—"}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {formatMeetingLine(meeting.date)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
