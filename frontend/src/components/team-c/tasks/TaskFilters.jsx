import { Search, X } from 'lucide-react';
import { Button } from '../../shared/Button';
import { DateInput, Input, Select } from '../../shared/Input';

export default function TaskFilters({
  searchTerm,
  startDateFilter,
  endDateFilter,
  priorityFilter,
  onSearchTermChange,
  onStartDateChange,
  onEndDateChange,
  onPriorityChange,
  onClear,
}) {
  const isClearDisabled = !searchTerm && !startDateFilter && !endDateFilter && !priorityFilter;

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-8">
      <div className="flex items-end gap-4 flex-wrap">
        <Input
          label="Search Title"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          iconLeft={<Search className="h-4 w-4" />}
          className="flex-1 min-w-[200px]"
        />

        <DateInput
          label="Start Date"
          value={startDateFilter}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="w-44"
        />

        <DateInput
          label="End Date"
          value={endDateFilter}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="w-44"
        />

        <Select
          label="Priority"
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
          options={[
            { value: '', label: 'All Priorities' },
            { value: 'LOW', label: 'Low' },
            { value: 'MEDIUM', label: 'Medium' },
            { value: 'HIGH', label: 'High' },
          ]}
          className="w-44"
        />

        <Button
          variant="ghost"
          iconLeft={<X className="h-4 w-4" />}
          onClick={onClear}
          disabled={isClearDisabled}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}
