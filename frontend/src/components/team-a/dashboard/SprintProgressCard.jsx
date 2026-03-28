import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function barColorClass(pct) {
  const p = Math.min(100, Math.max(0, Number(pct) || 0));
  if (p === 0) return "bg-gray-200";
  if (p >= 100) return "bg-green-500";
  if (p > 50) return "bg-primary-500";
  return "bg-amber-400";
}

export default function SprintProgressCard({ hierarchy }) {
  const list = Array.isArray(hierarchy) ? hierarchy : [];
  const withTasks = list.filter((s) => (s?.totalTasks ?? 0) > 0).slice(0, 3);
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setBarsReady(true));
    return () => cancelAnimationFrame(id);
  }, [withTasks.length]);

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-400">
        Sprint Progress
      </h2>
      {withTasks.length === 0 ? (
        <p className="flex-1 text-sm text-gray-500">No sprint data yet.</p>
      ) : (
        <ul className="min-h-0 flex-1 space-y-5">
          {withTasks.map((sprint, index) => {
            const pct = Math.min(
              100,
              Math.max(0, Number(sprint.progress) || 0)
            );
            const total = sprint.totalTasks ?? 0;
            const done = sprint.doneTasks ?? 0;

            return (
              <li key={String(sprint.sprintId ?? sprint.sprintName ?? index)}>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-700">
                    {sprint.sprintName ?? "Sprint"}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-gray-600">
                    {Math.round(pct)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-700 ease-out",
                      barColorClass(pct)
                    )}
                    style={{
                      width: barsReady ? `${pct}%` : "0%",
                      transitionDelay: `${index * 100}ms`,
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  {done}/{total} tasks
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
