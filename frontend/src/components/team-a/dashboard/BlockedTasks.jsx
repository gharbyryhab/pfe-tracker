import {
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";

export default function BlockedTasks({ blockedTasks }) {
  const list = Array.isArray(blockedTasks) ? blockedTasks : [];

  if (list.length === 0) {
    return (
      <div className="flex h-full items-center gap-2 rounded-xl bg-green-50 px-4 py-3">
        <CheckCircle2
          className="h-4 w-4 shrink-0 text-green-600"
          aria-hidden
        />
        <p className="text-sm text-gray-500">
          No blocked tasks — all clear!
        </p>
      </div>
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle
          className="h-4 w-4 shrink-0 text-amber-500"
          aria-hidden
        />
        <h2 className="text-sm font-semibold text-gray-800">Blocked Tasks</h2>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {list.map((task) => (
          <li key={String(task.taskId ?? task.title)} className="mb-3 last:mb-0">
            <div className="flex gap-3 rounded-xl border border-amber-100 border-l-4 border-l-amber-400 bg-amber-50 p-4">
              <span
                className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400 animate-pulse"
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  {task.title ?? "—"}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs text-gray-400">
                  <span>{task.sprintName ?? "—"}</span>
                  <ChevronRight
                    className="h-3 w-3 shrink-0 text-gray-400"
                    aria-hidden
                  />
                  <span>{task.userStoryTitle ?? "—"}</span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
