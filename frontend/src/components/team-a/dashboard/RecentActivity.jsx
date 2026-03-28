import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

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

function relativeLabel(dateValue) {
  if (dateValue == null) return "";
  const t = new Date(dateValue).getTime();
  if (Number.isNaN(t)) return "";
  const diff = Date.now() - t;
  if (diff < 0) return "just now";
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) {
    return `${min} minute${min === 1 ? "" : "s"} ago`;
  }
  const hr = Math.floor(min / 60);
  if (hr < 24) {
    return `${hr} hour${hr === 1 ? "" : "s"} ago`;
  }
  const days = Math.floor(hr / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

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
                  {relativeLabel(event.date)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
