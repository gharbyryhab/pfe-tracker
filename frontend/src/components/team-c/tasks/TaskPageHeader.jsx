import { Button } from '../../shared/Button';
import { Plus, Zap } from 'lucide-react';
import { formatDateRange } from './taskUtils';

export default function TaskPageHeader({
  selectedUserStory,
  userStoryState,
  selectedProjectId,
  selectedSprintId,
  isSupervisor,
  onBack,
  onCreate,
}) {
  return (
    <div className="flex items-start justify-between mb-8 gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-800">
            {selectedUserStory?.title ? `${selectedUserStory.title} - Tasks` : 'Tasks'}
          </h2>
          {selectedUserStory && (
            <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${userStoryState.className}`}>
              <span className="h-2 w-2 rounded-full bg-current opacity-80" />
              {userStoryState.label}
            </span>
          )}
        </div>

        <p className="text-sm text-gray-400 mt-1">
          {selectedUserStory
            ? formatDateRange(selectedUserStory.startDate, selectedUserStory.endDate)
            : 'Select a user story to manage its tasks'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {selectedProjectId && selectedSprintId && (
          <Button
            variant="ghost"
            iconLeft={<Zap className="h-4 w-4" />}
            className="text-gray-500 hover:text-gray-700"
            onClick={onBack}
          >
            Back to User Stories
          </Button>
        )}

        {!isSupervisor && (
          <Button
            variant="primary"
            iconLeft={<Plus className="h-4 w-4" />}
            onClick={onCreate}
            disabled={!selectedUserStory?._id}
          >
            New Task
          </Button>
        )}
      </div>
    </div>
  );
}
