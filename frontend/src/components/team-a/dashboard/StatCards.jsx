import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CalendarClock,
} from "lucide-react";

const COUNT_MS = 800;

function useCountUp(endValue) {
  const end =
    typeof endValue === "number" && !Number.isNaN(endValue) ? endValue : 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(0);
    const start = performance.now();
    let id;

    function tick(now) {
      const t = Math.min(1, (now - start) / COUNT_MS);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(Math.round(end * eased));
      if (t < 1) id = requestAnimationFrame(tick);
      else setDisplay(end);
    }

    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [end]);

  return display;
}

function nextMeetingHeadline(nextMeeting) {
  if (!nextMeeting?.date) return null;
  const d = new Date(nextMeeting.date);
  if (Number.isNaN(d.getTime())) return null;
  const ms = d.getTime() - Date.now();
  if (ms < 0) return { kind: "past" };
  const hoursLeft = ms / (1000 * 60 * 60);
  if (hoursLeft >= 24) {
    const days = Math.floor(hoursLeft / 24);
    return { kind: "days", text: `${days} day${days === 1 ? "" : "s"}` };
  }
  const dateStr = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return { kind: "soon", text: dateStr };
}

const cardShell =
  "flex h-full flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm";

export default function StatCards({ overview, showMeetingCard = true }) {
  const o = overview ?? {};
  const doneTasks = o.doneTasks ?? 0;
  const totalTasks = o.totalTasks ?? 0;
  const pending = Array.isArray(o.pendingValidations)
    ? o.pendingValidations
    : [];
  const pendingCount = pending.length;
  const nextMeeting = o.nextMeeting ?? null;

  const doneDisplay = useCountUp(doneTasks);
  const pendingDisplay = useCountUp(pendingCount);

  const headline = nextMeetingHeadline(nextMeeting);
  const subject = nextMeeting?.subject ?? "";

  return (
    <div className="contents">
      <div className={cardShell}>
        <div>
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-green-500"
              aria-hidden
            />
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
              Completed Tasks
            </h3>
          </div>
          <p className="text-4xl font-black tabular-nums text-gray-900">
            {doneDisplay}
          </p>
        </div>
        <p className="text-sm text-gray-600">of {totalTasks} total</p>
      </div>

      <div className={cardShell}>
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Clock className="h-5 w-5 shrink-0 text-amber-500" aria-hidden />
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
              Pending Validations
            </h3>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black tabular-nums text-gray-900">
              {pendingDisplay}
            </p>
            {pendingCount > 0 ? (
              <span
                className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500"
                aria-hidden
              />
            ) : null}
          </div>
        </div>
        <p className="text-sm text-gray-600">tasks awaiting review</p>
      </div>

      {showMeetingCard ? (
        <div className={cardShell}>
          <div>
            <div className="mb-3 flex items-center gap-2">
              <CalendarClock
                className="h-5 w-5 shrink-0 text-primary-500"
                aria-hidden
              />
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                Next Meeting
              </h3>
            </div>
            {!nextMeeting || !headline || headline.kind === "past" ? null : (
              <p
                className={`text-2xl font-bold ${
                  headline.kind === "soon"
                    ? "text-primary-600"
                    : "text-gray-900"
                }`}
              >
                {headline.text}
              </p>
            )}
          </div>
          {!nextMeeting || !headline || headline.kind === "past" ? (
            <p className="text-sm text-gray-400">No upcoming meetings</p>
          ) : (
            <p className="truncate text-sm text-gray-600" title={subject}>
              {subject || "—"}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
