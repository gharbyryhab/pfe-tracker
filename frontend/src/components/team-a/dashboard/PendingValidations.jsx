import { CheckCircle2, Clock } from "lucide-react";

export default function PendingValidations({
  pendingValidations,
  showHeading = true,
}) {
  const list = Array.isArray(pendingValidations) ? pendingValidations : [];

  if (list.length === 0) {
    return (
      <div className="flex h-full items-center gap-2 rounded-xl bg-green-50 px-4 py-3">
        <CheckCircle2
          className="h-4 w-4 shrink-0 text-green-600"
          aria-hidden
        />
        <p className="text-sm text-gray-600">All tasks validated</p>
      </div>
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col">
      {showHeading ? (
        <div className="mb-4 flex items-center gap-2">
          <Clock
            className="h-4 w-4 shrink-0 text-orange-500"
            aria-hidden
          />
          <h2 className="text-sm font-semibold text-gray-800">
            Pending Validations
          </h2>
        </div>
      ) : null}
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {list.map((item) => {
          const isRejected = item.reason === "last_validation_invalid";
          return (
            <li
              key={String(item.taskId ?? item.taskTitle)}
              className="mb-3 last:mb-0"
            >
              <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-4">
                <span className="min-w-0 text-sm font-semibold text-gray-800">
                  {item.taskTitle ?? "—"}
                </span>
                {isRejected ? (
                  <span className="shrink-0 rounded-full bg-red-100 px-2 py-1 text-xs text-red-600">
                    Rejected
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-500">
                    Awaiting review
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
