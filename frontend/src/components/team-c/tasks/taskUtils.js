import { formatDate } from '../../../utils/dateUtils';

export const priorityClasses = {
  LOW: 'bg-green-50 text-green-700 border border-green-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border border-amber-200',
  HIGH: 'bg-red-50 text-red-700 border border-red-200',
};

export const statusClasses = {
  TODO: 'bg-slate-50 text-slate-700 border border-slate-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border border-blue-200',
  STANDBY: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  DONE: 'bg-green-50 text-green-700 border border-green-200',
};

export const formatDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) return 'No date range';
  if (startDate && endDate) return `${formatDate(startDate)} → ${formatDate(endDate)}`;
  if (startDate) return `From ${formatDate(startDate)}`;
  return `Until ${formatDate(endDate)}`;
};

export const getEntityState = (startDate, endDate) => {
  const today = new Date();
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (start) start.setHours(0, 0, 0, 0);
  if (end) end.setHours(0, 0, 0, 0);

  if (start && now < start) {
    return { label: 'Pending', className: 'bg-gray-100 text-gray-600' };
  }

  if (end && now > end) {
    return { label: 'Completed', className: 'bg-green-100 text-green-700' };
  }

  return { label: 'Active', className: 'bg-blue-100 text-blue-700' };
};

export const getTaskDateValue = (value) => value?.split?.('T')?.[0] || '';
