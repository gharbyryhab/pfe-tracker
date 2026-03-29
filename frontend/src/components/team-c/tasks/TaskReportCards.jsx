import { priorityClasses, statusClasses, formatDateRange } from './taskUtils';

export function ProjectReportCard({ project, children }) {
  return (
    <div className="rounded-2xl border border-primary-200 bg-white p-6 shadow-md">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-400 mb-1">
          Project
        </p>
        <h4 className="text-2xl font-extrabold text-gray-900">
          {project?.title || 'Project'}
        </h4>
      </div>
      {children}
    </div>
  );
}

export function SprintReportCard({ sprint, children }) {
  return (
    <div className="rounded-2xl border border-primary-400 bg-primary-200 p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-widest text-primary-700 mb-1">
        Sprint
      </p>
      <div className="flex items-center justify-between gap-4 mb-1">
        <h5 className="text-lg font-extrabold text-primary-900">
          {sprint?.name || 'Sprint'}
        </h5>
        <span className="text-xs text-primary-700 whitespace-nowrap shrink-0">
          {formatDateRange(sprint?.startDate, sprint?.endDate)}
        </span>
      </div>
      {sprint?.description && (
        <p className="text-sm text-primary-800 mb-4">{sprint.description}</p>
      )}
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function UserStoryReportCard({ userStory, children }) {
  return (
    <div className="rounded-2xl border border-primary-200 bg-primary-50 p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-widest text-primary-500 mb-1">
        User Story
      </p>
      <div className="flex items-center justify-between gap-4 mb-1">
        <h6 className="text-base font-extrabold text-primary-900">
          {userStory?.title || 'User Story'}
        </h6>
        <div className="flex items-center gap-2 shrink-0">
          {userStory?.priority && (
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${priorityClasses[userStory.priority]}`}>
              {userStory.priority}
            </span>
          )}
          <span className="text-xs text-primary-500 whitespace-nowrap">
            {formatDateRange(userStory?.startDate, userStory?.endDate)}
          </span>
        </div>
      </div>
      {userStory?.description && (
        <p className="text-sm text-primary-700 mb-4">{userStory.description}</p>
      )}
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function TaskReportCard({ task }) {
  return (
    <div className="rounded-2xl border-2 border-gray-800 bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
        Task
      </p>
      <div className="flex items-center justify-between gap-4 mb-2">
        <p className="text-sm font-extrabold text-gray-800">
          {task?.title || 'Task'}
        </p>
        <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">
          {formatDateRange(task?.startDate, task?.endDate)}
        </span>
      </div>

      {task?.description && (
        <p className="text-sm text-gray-500 mb-3">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${statusClasses[task?.status || 'TODO']}`}>
          Status: {task?.status || 'TODO'}
        </span>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${priorityClasses[task?.priority || 'LOW']}`}>
          Priority: {task?.priority || 'LOW'}
        </span>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-slate-50 text-slate-600 border-slate-200">
          Validated: {task?.isValidated ? 'Yes' : 'No'}
        </span>
      </div>
    </div>
  );
}
