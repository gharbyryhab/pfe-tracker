import { CheckCircle2, History, X } from 'lucide-react';
import Alert from '../../shared/Alert';
import { Button } from '../../shared/Button';
import { Card } from '../../shared/Card';
import { Select, Textarea } from '../../shared/Input';
import Modal from '../../shared/Modal';
import { formatDate } from '../../../utils/dateUtils';
import { statusClasses } from './taskUtils';

export default function TaskWorkflowModal({
  task,
  isOpen,
  isSupervisor,
  workflowSubtitle,
  formError,
  statusForm,
  setStatusForm,
  historyModel,
  onClose,
  onStatusChange,
}) {
  if (!task) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[1100px]">
      <Modal.Header
        title={`${task.title} - Workflow`}
        subtitle={workflowSubtitle}
        onClose={onClose}
      />

      <Modal.Body>
        <div className="space-y-6">
          {formError && <Alert message={formError} />}

          <div className="rounded-2xl border border-green-200 bg-green-100/80 px-4 py-3 shadow-sm">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[task.status || 'TODO']}`}>
              Current Status: {task.status || 'TODO'}
            </span>
          </div>

          <div className={`grid grid-cols-1 gap-6 ${isSupervisor ? '' : 'xl:grid-cols-2'}`}>
            {!isSupervisor && (
              <div className="rounded-2xl border border-gray-300 bg-gray-100 p-4 shadow-sm">
                <Card className="border border-gray-800 bg-white shadow-sm">
                  <Card.Header>
                    <div>
                      <Card.Title>Change Status</Card.Title>
                      <Card.Subtitle>Update the task workflow status</Card.Subtitle>
                    </div>
                  </Card.Header>

                  <Card.Body>
                    <div className="space-y-4 rounded-xl border border-gray-300 bg-gray-100 p-4">
                      <Select
                        label="New Status"
                        value={statusForm.newStatus}
                        onChange={(e) => setStatusForm((prev) => ({ ...prev, newStatus: e.target.value }))}
                        options={[
                          { value: 'TODO', label: 'To Do' },
                          { value: 'IN_PROGRESS', label: 'In Progress' },
                          { value: 'STANDBY', label: 'Standby' },
                          { value: 'DONE', label: 'Done' },
                        ]}
                      />

                      <Textarea
                        label="Reason"
                        value={statusForm.reason}
                        onChange={(e) => setStatusForm((prev) => ({ ...prev, reason: e.target.value }))}
                        rows={4}
                        placeholder="Optional reason for the status change"
                      />

                      <Button
                        variant="secondary"
                        iconLeft={<CheckCircle2 className="h-4 w-4" />}
                        onClick={onStatusChange}
                      >
                        Update Status
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </div>
            )}

            <div className="rounded-2xl border border-gray-300 bg-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <History className="h-4 w-4 text-gray-500" />
                <p className="text-sm font-semibold text-gray-700">Status History</p>
              </div>

              {!historyModel?.statusHistory?.length ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500">
                  No history available.
                </div>
              ) : (
                <div className="space-y-3">
                  {historyModel.statusHistory.map((entry, index) => (
                    <div
                      key={`${entry.changedAt || index}-${index}`}
                      className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[entry.toStatus || 'TODO']}`}>
                          {(entry.fromStatus || 'None') + ' → ' + entry.toStatus}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600">{entry.reason || 'No reason provided'}</p>
                      {entry.changedAt && (
                        <p className="text-xs text-gray-500 mt-2">{formatDate(entry.changedAt)}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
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
