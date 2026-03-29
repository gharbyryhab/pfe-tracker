import { Calendar, CalendarX } from "lucide-react";
import { resolveJournalEventInstant } from "@/lib/journalEventInstant";
import EventCard from "./EventCard";

function groupEventsByMonth(events) {
  const list = Array.isArray(events) ? events : [];
  const sorted = [...list].sort((a, b) => {
    const tb = resolveJournalEventInstant(b)?.getTime() ?? 0;
    const ta = resolveJournalEventInstant(a)?.getTime() ?? 0;
    return tb - ta;
  });
  const groupedMap = sorted.reduce((acc, ev) => {
    const d = resolveJournalEventInstant(ev);
    if (!d || Number.isNaN(d.getTime())) return acc;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!acc.has(key)) acc.set(key, []);
    acc.get(key).push(ev);
    return acc;
  }, new Map());

  const sortedGroups = [...groupedMap.entries()].sort((a, b) =>
    b[0].localeCompare(a[0])
  );
  return sortedGroups.map(([key, items]) => ({ key, items }));
}

function monthLabelFromKey(ymKey) {
  const [y, m] = ymKey.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  if (Number.isNaN(d.getTime())) return ymKey;
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function isToday(dateValue) {
  if (dateValue == null) return false;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  const t = new Date();
  return (
    d.getFullYear() === t.getFullYear() &&
    d.getMonth() === t.getMonth() &&
    d.getDate() === t.getDate()
  );
}

function dotBgClass(event) {
  const { type, data = {} } = event;
  if (type === "validation") {
    return data.status === true ? "bg-green-500" : "bg-red-500";
  }
  if (type === "status_change") return "bg-blue-500";
  if (type === "meeting") return "bg-violet-500";
  if (type === "report") return "bg-amber-500";
  return "bg-gray-400";
}

function todayRingClass(event) {
  const { type, data = {} } = event;
  if (type === "validation") {
    return data.status === true
      ? "ring-green-300"
      : "ring-red-300";
  }
  if (type === "status_change") return "ring-blue-300";
  if (type === "meeting") return "ring-violet-300";
  if (type === "report") return "ring-amber-300";
  return "ring-gray-300";
}

function eventKey(event, index) {
  const d =
    resolveJournalEventInstant(event)?.toISOString() ?? event?.date ?? "";
  const t = event?.type;
  const id =
    event?.data?.validationId ??
    event?.data?.meetingId ??
    event?.data?.taskId ??
    event?.data?.reportId;
  return `${t}-${id ?? ""}-${d ?? ""}-${index}`;
}

export default function TimelineView({ events }) {
  const list = Array.isArray(events) ? events : [];
  const groups = groupEventsByMonth(list);

  if (list.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <CalendarX
          className="mb-4 h-20 w-20 text-gray-200"
          aria-hidden
        />
        <p className="text-xl font-semibold text-gray-500">No events found</p>
        <p className="mt-2 max-w-md text-sm text-gray-400">
          Try adjusting the filters or selecting a different period
        </p>
      </div>
    );
  }

  return (
    <div>
      {groups.map(({ key, items }) => (
        <section key={key} className="mb-10 last:mb-0">
          <div className="sticky top-0 z-10 mb-5 bg-gray-50 py-3">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-gray-900 px-5 py-2 text-xs font-bold text-white">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden />
              <span className="min-w-0 text-sm">{monthLabelFromKey(key)}</span>
              <span className="ml-1 shrink-0 font-bold text-gray-400">
                ({items.length} event{items.length === 1 ? "" : "s"})
              </span>
            </div>
          </div>

          <div className="relative pl-11">
            <div
              className="absolute bottom-0 left-4 top-0 w-px bg-gray-200"
              aria-hidden
            />
            {items.map((event, idx) => {
              const today = isToday(resolveJournalEventInstant(event));
              const ring = todayRingClass(event);
              return (
                <div key={eventKey(event, idx)} className="relative mb-5 last:mb-0">
                  <span
                    className={`absolute -left-[35px] top-6 h-4 w-4 rounded-full border-2 border-white shadow-sm ${dotBgClass(
                      event
                    )} ${today ? `animate-pulse ring-2 ring-offset-1 ${ring}` : ""}`}
                    aria-hidden
                  />
                  <EventCard event={event} />
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
