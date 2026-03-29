import { Card } from '../../shared/Card';
import { formatDateRange, priorityClasses, statusClasses } from './taskUtils';

export default function TaskCard({ task, onClick }) {
  return (
    <Card variant="interactive" onClick={onClick}>
      <Card.Header>
        <div>
          <Card.Title>{task.title}</Card.Title>
          <Card.Subtitle>{formatDateRange(task.startDate, task.endDate)}</Card.Subtitle>
        </div>
      </Card.Header>

      <Card.Body>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${priorityClasses[task.priority || 'LOW']}`}>
            Priority: {task.priority || 'LOW'}
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center ${statusClasses[task.status || 'TODO']}`}>
            Status: {task.status || 'TODO'}
          </span>
        </div>

        <p className="text-sm text-gray-500">{task.description || 'No description'}</p>
      </Card.Body>
    </Card>
  );
}
