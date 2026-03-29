import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveJournalEventInstant } from "@/lib/journalEventInstant";

function dotClassForEvent(event) {
  const { type, data = {} } = event;
  if (type === "validation") {
    return data.status === true ? "bg-green-500" : "bg-red-500";
  }
  if (type === "status_change") return "bg-blue-500";
  if (type === "meeting") return "bg-violet-500";
  if (type === "report") return "bg-amber-500";
  return "bg-gray-400";
}

function formatToStatus(status) {
  if (status == null || status === "") return "—";
  if (status === "IN_PROGRESS" || status === "INPROGRESS") return "In progress";
  return String(status).replace(/_/g, " ");
}

const getRelativeTime = (dateValue) => {
  if (!dateValue) return "unknown time";

  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "unknown time";

  const diffMs = Date.now() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffSeconds < 60) return "just now";
  if (diffMinutes < 60)
    return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;
  if (diffHours < 24)
    return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  if (diffDays < 7)
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function eventLabel(event) {
  const { type, data = {} } = event;
  if (type === "status_change") {
    const title = data.taskTitle ?? "Task";
    return `${title} → ${formatToStatus(data.toStatus)}`;
  }
  if (type === "meeting") {
    return `Meeting: ${data.subject ?? "—"}`;
  }
  if (type === "validation") {
    return `Task ${data.status === true ? "validated" : "rejected"}`;
  }
  if (type === "report") {
    return `Report uploaded: ${data.title ?? "—"}`;
  }
  return String(type || "Event");
}

export default function RecentActivity({ journal }) {
  const raw = Array.isArray(journal) ? journal : [];
  const items = raw.slice(-6).reverse();

  return (
    <div className="relative flex h-full min-h-0 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <Activity
        className="absolute right-5 top-5 h-8 w-8 text-primary-200"
        aria-hidden
      />
      <h2 className="mb-1 pr-14 text-xs font-semibold uppercase tracking-widest text-gray-400">
        Recent Activity
      </h2>
      {items.length === 0 ? (
        <p className="mt-4 flex-1 text-sm text-gray-500">No activity yet.</p>
      ) : (
        <ul className="mt-4 min-h-0 flex-1 overflow-y-auto">
          {items.map((event, idx) => (
            <li
              key={`${event.type}-${idx}-${event.date}`}
              className="flex items-start gap-3 border-b border-gray-50 py-2.5 last:border-0"
            >
              <span
                className={cn(
                  "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                  dotClassForEvent(event)
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-700">
                  {eventLabel(event)}
                </p>
                <p className="text-xs text-gray-400">
                  {getRelativeTime(resolveJournalEventInstant(event))}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
