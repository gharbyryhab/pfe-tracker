import { FolderOpen, User, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProjectList({ projects, onSelect }) {
  const list = Array.isArray(projects) ? projects : [];

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-6 py-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-100 bg-gray-50">
            <FolderOpen className="h-5 w-5 text-primary-600" aria-hidden />
          </span>
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">
              Your Projects
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Select a project to view its dashboard
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {list.length === 0 ? (
          <p className="text-center text-sm text-gray-600">No projects yet.</p>
        ) : (
          <ul className="space-y-3">
            {list.map((project) => (
              <li key={String(project._id)}>
                <button
                  type="button"
                  onClick={() => onSelect?.(project._id)}
                  className={cn(
                    "group flex w-full items-stretch gap-4 rounded-2xl border border-gray-100 bg-white p-5 text-left",
                    "shadow-sm transition hover:border-primary-300",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">
                      {project.title ?? "—"}
                    </p>
                    {project.description ? (
                      <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                        {project.description}
                      </p>
                    ) : null}
                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                      <User
                        className="h-3.5 w-3.5 shrink-0 text-gray-400"
                        aria-hidden
                      />
                      <span className="min-w-0 truncate">
                        <span className="font-medium text-gray-800">
                          {project.studentId?.name ?? "—"}
                        </span>
                        {project.studentId?.email ? (
                          <span className="text-gray-500">
                            {" "}
                            · {project.studentId.email}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center self-center">
                    <ChevronRight
                      className="h-5 w-5 text-gray-300 transition group-hover:text-primary-500"
                      aria-hidden
                    />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
