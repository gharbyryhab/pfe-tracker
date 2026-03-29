import { Plus, PenLine, X } from 'lucide-react';
import Alert from '../../shared/Alert';
import { Button } from '../../shared/Button';
import { DateInput, FormRow, Input, Select, Textarea } from '../../shared/Input';
import Modal from '../../shared/Modal';

export default function TaskFormModal({
  mode = 'create',
  isOpen,
  onClose,
  form,
  setForm,
  formError,
  submitting,
  userStoryStart,
  userStoryEnd,
  onSubmit,
}) {
  const isCreate = mode === 'create';

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <Modal.Header
        title={isCreate ? 'Create Task' : 'Edit Task'}
        subtitle={
          isCreate
            ? 'Fill in the task details inside the selected user story interval'
            : 'Update task details'
        }
        onClose={onClose}
      />

      <Modal.Body>
        <div className="space-y-4">
          {formError && <Alert message={formError} />}

          <Input
            label="Title"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            required
          />

          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            rows={4}
          />

          <Select
            label="Priority"
            value={form.priority}
            onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
            options={[
              { value: 'LOW', label: 'Low' },
              { value: 'MEDIUM', label: 'Medium' },
              { value: 'HIGH', label: 'High' },
            ]}
          />

          <FormRow cols={2}>
            <DateInput
              label="Start Date"
              value={form.startDate}
              min={userStoryStart}
              max={userStoryEnd}
              onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
              required={isCreate}
            />
            <DateInput
              label="End Date"
              value={form.endDate}
              min={form.startDate || userStoryStart}
              max={userStoryEnd}
              onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
              required={isCreate}
            />
          </FormRow>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="ghost" iconLeft={<X className="h-4 w-4" />} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          iconLeft={isCreate ? <Plus className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}
          loading={submitting}
          onClick={onSubmit}
        >
          {isCreate ? 'Create Task' : 'Save Changes'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
