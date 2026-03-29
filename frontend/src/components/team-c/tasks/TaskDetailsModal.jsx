import { PenLine, Trash2, Workflow, X } from 'lucide-react';
import { Button } from '../../shared/Button';
import Modal from '../../shared/Modal';
import { formatDateRange, priorityClasses, statusClasses } from './taskUtils';

export default function TaskDetailsModal({
  task,
  isOpen,
  isSupervisor,
  onClose,
  onEdit,
  onWorkflow,
  onDelete,
}) {
  if (!task) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <Modal.Header
        title={task.title}
        subtitle={formatDateRange(task.startDate, task.endDate)}
        onClose={onClose}
      />

      <Modal.Body>
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${priorityClasses[task.priority || 'LOW']}`}>
              Priority: {task.priority || 'LOW'}
            </span>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[task.status || 'TODO']}`}>
              Status: {task.status || 'TODO'}
            </span>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Description</p>
            <p className="text-sm text-gray-500">{task.description || 'No description'}</p>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="flex-wrap">
        {!isSupervisor && (
          <Button variant="ghost" iconLeft={<PenLine className="h-4 w-4" />} onClick={onEdit}>
            Edit
          </Button>
        )}

        <Button variant="secondary" iconLeft={<Workflow className="h-4 w-4" />} onClick={onWorkflow}>
          Workflow
        </Button>

        {!isSupervisor && (
          <Button variant="danger" iconLeft={<Trash2 className="h-4 w-4" />} onClick={onDelete}>
            Delete
          </Button>
        )}

        <Button variant="primary" iconLeft={<X className="h-4 w-4" />} onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
