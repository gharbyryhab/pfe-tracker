import { ClipboardList, Search } from 'lucide-react';
import { Button } from '../../shared/Button';
import TaskCard from './TaskCard';

function EmptyState({ icon, title, description, action }) {
  const Icon = icon;

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-primary-400" />
      </div>
      <p className="text-gray-700 font-semibold text-xl">{title}</p>
      <p className="text-gray-400 text-sm mt-2">{description}</p>
      {action}
    </div>
  );
}

export default function TasksContent({
  loading,
  selectedUserStoryId,
  tasks,
  filteredTasks,
  isSupervisor,
  onCreate,
  onClearFilters,
  onOpenTask,
}) {
  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!selectedUserStoryId) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No user story selected"
        description="Open tasks from a user story detail modal to keep the hierarchy coherent."
      />
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No tasks found"
        description={
          isSupervisor
            ? 'No tasks have been added to this user story yet.'
            : 'Create your first task for this user story.'
        }
        action={
          !isSupervisor ? (
            <Button variant="primary" className="mt-5" onClick={onCreate}>
              Create a Task
            </Button>
          ) : null
        }
      />
    );
  }

  if (filteredTasks.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="No results found"
        description="No tasks match your current filters."
        action={
          <Button variant="ghost" className="mt-4" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {filteredTasks.map((task) => (
        <TaskCard key={task._id} task={task} onClick={() => onOpenTask(task)} />
      ))}
    </div>
  );
}
