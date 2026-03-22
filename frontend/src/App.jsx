// src/App.jsx
import Button from './components/shared/Button'
import Badge from './components/shared/Badge'
import Card, { CardBody, CardHeader, CardTitle } from './components/shared/Card'
import Modal from './components/shared/Modal'
import Input, {
  Textarea,
  Select,
  FormRow,
  DateInput,
} from './components/shared/Input'
import { useState } from 'react'
import { Plus, Check, X, ArrowRight } from 'lucide-react'

export default function App() {
  const [open, setOpen] = useState(false)
  const SectionLabel = ({ children }) => (
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
      {children}
    </p>
  )
  const [modal1Open, setModal1Open] = useState(false)
  const [modal2Open, setModal2Open] = useState(false)
  const [modal3Open, setModal3Open] = useState(false)
  const [modal4Open, setModal4Open] = useState(false)

  const [validationChoice, setValidationChoice] = useState('validate') 
  const inputClass =
  'w-full px-3 py-2 text-sm text-gray-900 border border-gray-200 rounded-lg ' +
  'focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 ' +
  'placeholder:text-gray-400 transition-colors duration-150'

  // Icons
const SearchIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
)

const XIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
)
  return (

    <div style={{ padding: '40px', backgroundColor: '#F9FAFB', minHeight: '100vh' }}>

      <h2 style={{ marginBottom: '16px', fontFamily: 'Montserrat' }}>Variants</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px' }}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="success">Success</Button>
      </div>

      <h2 style={{ marginBottom: '16px', fontFamily: 'Montserrat' }}>Sizes</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px', alignItems: 'center' }}>
        <Button variant="primary" size="sm">Small</Button>
        <Button variant="primary" size="md">Medium</Button>
        <Button variant="primary" size="lg">Large</Button>
      </div>

      <h2 style={{ marginBottom: '16px', fontFamily: 'Montserrat' }}>States</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px' }}>
        <Button variant="primary" loading>Loading</Button>
        <Button variant="primary" disabled>Disabled</Button>
        <Button variant="primary" fullWidth loading>Sign In</Button>
        <Button variant="secondary" iconLeft={<Plus size={16} />}>With Icon Left</Button>
        <Button variant="secondary" iconRight={<ArrowRight size={16} />}>With Icon Right</Button>
        
      </div>

      <h2 style={{ marginBottom: '16px', fontFamily: 'Montserrat' }}>Real use cases</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <Button variant="primary" iconLeft={<Plus size={16} />}>Create Sprint</Button>
        <Button variant="success" iconLeft={<Check size={16} />}>Validate</Button>
        <Button variant="danger" iconLeft={<X size={16} />}>Invalidate</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost" iconRight={<ArrowRight size={16} />}>View Details</Button>
      </div>
      <div style={{ padding: '40px', backgroundColor: '#F9FAFB', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <Badge variant="todo" />
        <Badge variant="inprogress" />
        <Badge variant="standby" />
        <Badge variant="done" />
        <Badge variant="validated" />
        <Badge variant="invalidated" />
        <Badge variant="student" />
        <Badge variant="company" />
        <Badge variant="university" />
        <Badge variant="latest" />
        <Badge variant="version" label="v2.1" />
        <Badge variant="done" onRemove={() => alert('removed')} />
        <Badge variant="invalidated" onRemove={() => alert('removed')} />
      </div>

      <div style={{ padding: '40px', backgroundColor: '#F9FAFB', display: 'flex', gap: '16px' }}>

        {/* Project Card */}
        <Card variant="interactive" style={{ width: '280px' }}>
          <Card.Header>
            <div>
              <Card.Title>Authentication System</Card.Title>
              <Card.Subtitle>Backend API project</Card.Subtitle>
            </div>
            <Badge variant="active" />
          </Card.Header>
          <Card.Body>
            <p style={{ fontSize: '12px', color: '#6B7280' }}>
              API for user auth and role management
            </p>
          </Card.Body>
          <Card.Footer>
            <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
              Last updated 2 hours ago
            </span>
          </Card.Footer>
        </Card>

        {/* Task Card */}
        <Card variant="interactive" style={{ width: '280px' }}>
          <Card.Header>
            <Card.Title>Implement JWT Auth</Card.Title>
            <Badge variant="inprogress" />
          </Card.Header>
          <Card.Body>
            <Card.Subtitle>US-04 · Authentication</Card.Subtitle>
          </Card.Body>
          <Card.Footer>
            <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
              Changed 3 hours ago
            </span>
          </Card.Footer>
        </Card>

      </div>
      <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Modal Component
          </h1>
          <p className="text-gray-500 text-sm">
            PFE Tracker design system — accessible modal dialogs with React Portal
          </p>
        </div>

        {/* Trigger buttons */}
        <section className="mb-10">
          <SectionLabel>Open Modal Examples</SectionLabel>
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" size="sm" onClick={() => setModal1Open(true)}>
              Delete Sprint
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModal2Open(true)}>
              Create Sprint
            </Button>
            <Button variant="success" size="sm" onClick={() => setModal3Open(true)}>
              Validate Task
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModal4Open(true)}>
              Plan Meeting
            </Button>
          </div>
        </section>

        {/* Modal 1 — Delete Sprint (sm) */}
        <Modal
          isOpen={modal1Open}
          onClose={() => setModal1Open(false)}
          size="sm"
        >
          <Modal.Header
            title="Delete Sprint"
            subtitle="This action cannot be undone"
            showClose={true}
            onClose={() => setModal1Open(false)}
          />
          <Modal.Body>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete Sprint 1 — Setup? All user stories and tasks will be permanently removed.
            </p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setModal1Open(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={() => setModal1Open(false)}>
              Delete Sprint
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Modal 2 — Create Sprint (md) */}
        <Modal
          isOpen={modal2Open}
          onClose={() => setModal2Open(false)}
          size="md"
        >
          <Modal.Header
            title="Create New Sprint"
            subtitle="Add a sprint to your project"
            showClose={true}
            onClose={() => setModal2Open(false)}
          />
          <Modal.Body>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Sprint name
              </label>
              <input
                type="text"
                placeholder="Sprint 1 — Setup"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Start date
                </label>
                <input type="date" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  End date
                </label>
                <input type="date" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                placeholder="What are the goals for this sprint?"
                className={inputClass}
              />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setModal2Open(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModal2Open(false)}>
              Create Sprint
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Modal 3 — Validate Task (md) */}
        <Modal
          isOpen={modal3Open}
          onClose={() => setModal3Open(false)}
          size="md"
        >
          <Modal.Header
            title="Validate Task"
            subtitle="Implement JWT Authentication"
            showClose={true}
            onClose={() => setModal3Open(false)}
          />
          <Modal.Body>
            <div className="mb-4">
              <Badge variant="done" size="md" />
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Confirm your validation decision for this task.
            </p>
            <div className="space-y-3 mb-4">
              {/* Validate option */}
              <label
                className={`flex items-start gap-3 p-3 border rounded-xl cursor-pointer transition-colors duration-150 ${
                  validationChoice === 'validate'
                    ? 'border-green-300 bg-green-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="validation"
                  value="validate"
                  checked={validationChoice === 'validate'}
                  onChange={(e) => setValidationChoice(e.target.value)}
                  className="mt-0.5 w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                />
                <div>
                  <span className={`text-sm font-medium ${
                    validationChoice === 'validate' ? 'text-green-700' : 'text-gray-700'
                  }`}>
                    Validate
                  </span>
                  <p className="text-xs text-gray-500">Task meets all requirements</p>
                </div>
              </label>
              {/* Invalidate option */}
              <label
                className={`flex items-start gap-3 p-3 border rounded-xl cursor-pointer transition-colors duration-150 ${
                  validationChoice === 'invalidate'
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="validation"
                  value="invalidate"
                  checked={validationChoice === 'invalidate'}
                  onChange={(e) => setValidationChoice(e.target.value)}
                  className="mt-0.5 w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                />
                <div>
                  <span className={`text-sm font-medium ${
                    validationChoice === 'invalidate' ? 'text-red-700' : 'text-gray-700'
                  }`}>
                    Invalidate
                  </span>
                  <p className="text-xs text-gray-500">Task needs more work</p>
                </div>
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Note (optional)
              </label>
              <textarea
                rows={2}
                placeholder="Add a comment for the student..."
                className={inputClass}
              />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setModal3Open(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModal3Open(false)}>
              Confirm Decision
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Modal 4 — Plan Meeting (lg) */}
        <Modal
          isOpen={modal4Open}
          onClose={() => setModal4Open(false)}
          size="lg"
        >
          <Modal.Header
            title="Plan a Meeting"
            subtitle="Schedule a follow-up with your supervisors"
            showClose={true}
            onClose={() => setModal4Open(false)}
          />
          <Modal.Body>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Meeting subject
              </label>
              <input
                type="text"
                placeholder="Sprint 1 Review"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date
                </label>
                <input type="date" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Time
                </label>
                <input type="time" className={inputClass} />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Agenda
              </label>
              <textarea
                rows={4}
                placeholder="Topics to discuss during this meeting..."
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Link to (optional)
              </label>
              <select className={inputClass}>
                <option value="">None</option>
                <option value="user_story">A User Story</option>
                <option value="task">A Task</option>
                <option value="report">A Report Version</option>
              </select>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setModal4Open(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModal4Open(false)}>
              Schedule Meeting
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Feature list */}
        <section className="mb-10">
          <SectionLabel>Features</SectionLabel>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              React Portal — renders outside DOM tree
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              5 sizes: sm, md, lg, xl, full
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              Escape key closes modal
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              Click overlay closes modal
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              Focus trap — Tab stays inside modal
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              Body scroll lock when open
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              Sub-components: Modal.Header, Modal.Body, Modal.Footer
            </li>
          </ul>
        </section>

        {/* Footer */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-400">
            PFE Tracker Design System — Modal Component
          </p>
        </div>
      </div>
    </div>
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Input Components
          </h1>
          <p className="text-gray-500 text-sm">
            PFE Tracker design system — form inputs with consistent styling
          </p>
        </div>

        {/* Group 1 — Input variants */}
        <section className="mb-10">
          <SectionLabel>Input variants</SectionLabel>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Sprint name"
              placeholder="Sprint 1 — Setup"
            />
            <Input
              label="Search tasks"
              placeholder="Search..."
              iconLeft={<SearchIcon />}
            />
            <Input
              label="Assignee"
              placeholder="Select a team member"
              iconRight={<XIcon />}
            />
            <Input
              label="Task title"
              value="Fix bug"
              error="A task with this title already exists"
              onChange={() => {}}
            />
            <Input
              label="Project ID"
              value="PRJ-001"
              disabled
            />
            <Input
              label="Meeting subject"
              placeholder="Sprint Review Meeting"
              required
            />
          </div>
        </section>

        {/* Group 2 — Textarea */}
        <section className="mb-10">
          <SectionLabel>Textarea</SectionLabel>
          <div className="grid grid-cols-2 gap-4">
            <Textarea
              label="Sprint description"
              placeholder="Describe the goals for this sprint..."
              rows={3}
            />
            <Textarea
              label="Agenda"
              error="Agenda is required"
              rows={2}
            />
            <div className="col-span-2">
              <Textarea
                label="Meeting summary"
                hint="Fill this after the meeting is completed"
                rows={4}
              />
            </div>
          </div>
        </section>

        {/* Group 3 — Select */}
        <section className="mb-10">
          <SectionLabel>Select</SectionLabel>
          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Status"
              options={[
                { value: 'todo', label: 'To Do' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'standby', label: 'Standby' },
                { value: 'done', label: 'Done' },
              ]}
            />
            <Select
              label="Priority"
              placeholder="Select priority"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'critical', label: 'Critical' },
              ]}
            />
            <Select
              label="Link to"
              options={[
                { value: 'none', label: 'None' },
                { value: 'user_story', label: 'User Story' },
                { value: 'task', label: 'Task' },
                { value: 'report', label: 'Report Version' },
              ]}
            />
          </div>
        </section>

        {/* Group 4 — Date inputs */}
        <section className="mb-10">
          <SectionLabel>Date inputs</SectionLabel>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <DateInput
              label="Start date"
              required
            />
            <DateInput
              label="End date"
              required
            />
          </div>
          <div className="max-w-md">
            <FormRow cols={2}>
              <DateInput label="Start date" />
              <DateInput label="End date" />
            </FormRow>
          </div>
        </section>

        {/* Group 5 — Real forms from PFE Tracker */}
        <section className="mb-10">
          <SectionLabel>Real forms from PFE Tracker</SectionLabel>
          <div className="grid grid-cols-2 gap-6">
            {/* Form 1 — Create Sprint */}
            <Card>
              <CardHeader>
                <CardTitle>Create Sprint</CardTitle>
              </CardHeader>
              <CardBody>
                <div className="flex flex-col gap-4">
                  <Input
                    label="Sprint name"
                    placeholder="Sprint 1 — Setup"
                    required
                  />
                  <Textarea
                    label="Description"
                    placeholder="Sprint goals..."
                    rows={2}
                  />
                  <FormRow cols={2}>
                    <DateInput label="Start date" required />
                    <DateInput label="End date" required />
                  </FormRow>
                  <div className="flex justify-end gap-3 pt-2">
                    <Button variant="secondary" size="sm">
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm">
                      Create Sprint
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Form 2 — Plan Meeting */}
            <Card>
              <CardHeader>
                <CardTitle>Plan Meeting</CardTitle>
              </CardHeader>
              <CardBody>
                <div className="flex flex-col gap-4">
                  <Input
                    label="Subject"
                    placeholder="Sprint 1 Review"
                    required
                  />
                  <Textarea
                    label="Agenda"
                    placeholder="Topics to cover..."
                    rows={3}
                  />
                  <FormRow cols={2}>
                    <DateInput label="Date" required />
                    <Input type="time" label="Time" required />
                  </FormRow>
                  <Select
                    label="Link to"
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'user_story', label: 'User Story' },
                      { value: 'task', label: 'Task' },
                      { value: 'report', label: 'Report Version' },
                    ]}
                  />
                  <div className="flex justify-end gap-3 pt-2">
                    <Button variant="secondary" size="sm">
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm">
                      Schedule
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-400">
            PFE Tracker Design System — Input Components
          </p>
        </div>
      </div>
    </div>
    </div>
    


  )
}