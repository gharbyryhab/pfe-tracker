import { Loader2, X } from 'lucide-react';
import Alert from '../../shared/Alert';
import { Button } from '../../shared/Button';
import Modal from '../../shared/Modal';
import {
  ProjectReportCard,
  SprintReportCard,
  TaskReportCard,
  UserStoryReportCard,
} from './TaskReportCards';

function EmptyNestedState({ message, borderClass = 'border-gray-300' }) {
  return (
    <div className={`rounded-xl border border-dashed ${borderClass} bg-white/80 p-4 text-sm text-gray-500`}>
      {message}
    </div>
  );
}

export default function TaskReportModal({
  isOpen,
  onClose,
  reportType,
  reportLoading,
  reportError,
  reportData,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[1200px]">
      <Modal.Header
        title={
          <span className="text-2xl font-extrabold text-gray-900">
            {reportType === 'project' ? 'Project Report' : 'Sprint Report'}
          </span>
        }
        onClose={onClose}
      />

      <Modal.Body>
        <div className="space-y-6">
          {reportError && <Alert message={reportError} />}

          {reportLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            </div>
          ) : reportType === 'project' && reportData ? (
            <ProjectReportCard project={reportData.project}>
              <div className="space-y-5">
                {reportData.sprints?.length ? (
                  reportData.sprints.map((sprint) => (
                    <SprintReportCard key={sprint._id} sprint={sprint}>
                      <div className="space-y-4">
                        {sprint.userStories?.length ? (
                          sprint.userStories.map((story) => (
                            <UserStoryReportCard key={story._id} userStory={story}>
                              <div className="space-y-3">
                                {story.tasks?.length ? (
                                  story.tasks.map((task) => (
                                    <TaskReportCard key={task._id} task={task} />
                                  ))
                                ) : (
                                  <EmptyNestedState message="No tasks" borderClass="border-emerald-300" />
                                )}
                              </div>
                            </UserStoryReportCard>
                          ))
                        ) : (
                          <EmptyNestedState message="No user stories" borderClass="border-amber-300" />
                        )}
                      </div>
                    </SprintReportCard>
                  ))
                ) : (
                  <EmptyNestedState message="No sprints found" borderClass="border-blue-300" />
                )}
              </div>
            </ProjectReportCard>
          ) : reportType === 'sprint' && reportData ? (
            <SprintReportCard sprint={reportData.sprint}>
              <div className="space-y-4">
                {reportData.userStories?.length ? (
                  reportData.userStories.map((story) => (
                    <UserStoryReportCard key={story._id} userStory={story}>
                      <div className="space-y-3">
                        {story.tasks?.length ? (
                          story.tasks.map((task) => (
                            <TaskReportCard key={task._id} task={task} />
                          ))
                        ) : (
                          <EmptyNestedState message="No tasks" borderClass="border-emerald-300" />
                        )}
                      </div>
                    </UserStoryReportCard>
                  ))
                ) : (
                  <EmptyNestedState message="No user stories found" borderClass="border-amber-300" />
                )}
              </div>
            </SprintReportCard>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-400">
              No report loaded
            </div>
          )}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="primary" iconLeft={<X className="h-4 w-4" />} onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
