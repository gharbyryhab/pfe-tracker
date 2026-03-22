# PFE Tracker — Full Project Context for Cursor AI

## What is this project
A project management web application for tracking final year projects (PFE),
similar to Jira and Linear. Built for ISAMM university.

Hierarchy: Project → Sprints → User Stories → Tasks

---

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- REST API

### Frontend
- React 18 (NOT Next.js — pure Vite + React)
- Vite
- Tailwind CSS v3
- Zustand (global state)
- React Router v6
- React Hook Form
- Axios (API calls)
- Lucide React (icons)
- JSX only — NO TypeScript, NO TSX anywhere

---

## Roles — EXACT backend strings
```
'student'              → creates everything, changes task statuses
'academic_supervisor'  → validates/invalidates tasks + validates meetings
'company_supervisor'   → validates/invalidates tasks only
```

### Role permissions matrix

| Action                        | student | academic_supervisor | company_supervisor |
|-------------------------------|---------|--------------------|--------------------|
| Create project                | ✓       | ✗                  | ✗                  |
| Create sprint                 | ✓       | ✗                  | ✗                  |
| Create user story             | ✓       | ✗                  | ✗                  |
| Create task                   | ✓       | ✗                  | ✗                  |
| Change task status            | ✓       | ✗                  | ✗                  |
| Upload report                 | ✓       | ✗                  | ✗                  |
| Plan/edit meeting             | ✓       | ✗                  | ✗                  |
| Complete meeting (add CR)     | ✓       | ✗                  | ✗                  |
| Validate/invalidate task      | ✗       | ✓                  | ✓                  |
| Validate meeting content      | ✗       | ✓                  | ✗                  |
| View all content              | ✓       | ✓                  | ✓                  |

---

## Task Statuses — EXACT backend strings (UPPERCASE)
```
'TODO'        → To Do        (indigo)
'IN_PROGRESS' → In Progress  (blue)
'STANDBY'     → Standby      (amber) — blocked task
'DONE'        → Done         (green) — only Done tasks can be validated
```

### Task status rules
- Only student can change task status
- Validation only works on tasks with status 'DONE'
- When a task is invalidated → status automatically resets to 'IN_PROGRESS'
- Status history is tracked on every change

---



## Data Models — Key Fields

### User
```js
{
  _id, name, email, role, password (never returned),
  createdAt, updatedAt
}
```

### Project
```js
{
  _id, title, description,
  studentId,              // ref: User
  academicSupervisorId,   // ref: User
  companySupervisorId,    // ref: User
  createdAt, updatedAt
}
```

### Sprint
```js
{
  _id, name, description,
  startDate, endDate,
  projectId,              // ref: Project
  createdAt, updatedAt
}
```

### UserStory
```js
{
  _id, title, description,
  startDate, endDate,     // must be within sprint dates
  sprintId,               // ref: Sprint
  createdAt, updatedAt
}
```

### Task
```js
{
  _id, title, description, priority,
  status,                 // 'TODO'|'IN_PROGRESS'|'STANDBY'|'DONE'
  userStory,              // ref: UserStory
  assignedTo,             // ref: User
  startDate, endDate,     // must be within user story dates
  isValidated,            // boolean
  validationDate,
  statusHistory: [{
    fromStatus, toStatus,
    changedBy,            // ref: User
    reason, changedAt
  }],
  createdAt, updatedAt
}
```

### Meeting
```js
{
  _id, date, subject, agenda, meetingSummary,
  projectId,              // ref: Project
  createdBy,              // ref: User (student)
  taskId,                 // ref: Task (optional)
  userStoryId,            // ref: UserStory (optional)
  reportVersionId,        // ref: ReportVersion (optional)
  isContentValidated,     // boolean (by academic_supervisor)
  academicSupervisorId,   // ref: User
  validationDate,
  createdAt, updatedAt
}
```

### ReportVersion
```js
{
  _id, title, fileName, path,
  versionNumber,          // auto-incremented per project
  projectId,              // ref: Project
  submissionDate,
  isValidated,            // boolean
  createdAt, updatedAt
}
```

### Validation
```js
{
  _id,
  status,                 // boolean: true=validated, false=invalidated
  comment,
  taskId,                 // ref: Task (optional)
  reportVersionId,        // ref: ReportVersion (optional)
  academicSupervisorId,   // ref: User (optional)
  companySupervisorId,    // ref: User (optional)
  studentId,              // ref: User
  meetingId,              // ref: Meeting (optional — or "hors réunion")
  validationDate,
  createdAt, updatedAt
}
```

---


## Design System

### Colors — Tailwind classes
```
Primary button/links:  bg-primary-600  (#4F46E5)
Primary hover:         bg-primary-700  (#4338CA)
Primary light:         bg-primary-50   (#EEF2FF)

Page background:       bg-gray-50      (#F9FAFB)
Sidebar background:    bg-gray-100     (#F3F4F6)
Card background:       bg-white        (#FFFFFF)
Borders:               border-gray-200 (#E5E7EB)

Text headings:         text-gray-900   (#111827)
Text body:             text-gray-700   (#374151)
Text muted:            text-gray-500   (#6B7280)
```

### Task status colors
```
TODO        → bg-primary-50  text-primary-800  dot: bg-primary-500
IN_PROGRESS → bg-blue-50     text-blue-800     dot: bg-blue-500
STANDBY     → bg-amber-50    text-amber-800    dot: bg-amber-500
DONE        → bg-green-50    text-green-800    dot: bg-green-500
validated   → bg-green-50    text-green-700
invalidated → bg-red-50      text-red-700
```

### Role colors
```
student               → bg-primary-50  text-primary-800
academic_supervisor   → bg-violet-50   text-violet-800
company_supervisor    → bg-cyan-50     text-cyan-800
```

### Meeting status (derived)
```
no meetingSummary + !isContentValidated  → 'planned'   (amber)
has meetingSummary + !isContentValidated → 'completed' (blue)
isContentValidated = true                → 'validated' (green)
```

### Typography
```
Font: Montserrat (Google Fonts)
Weights: 400 | 500 | 600 | 700
Set as default in tailwind.config.js fontFamily.sans
```

### Shared components (src/components/shared/)
```
Button.jsx    → variants: primary|secondary|ghost|danger|success
               sizes: sm|md|lg
               props: loading, disabled, iconLeft, iconRight, fullWidth

Badge.jsx     → variants: todo|inprogress|standby|done|validated|
                           invalidated|planned|completed|validated_meeting|
                           student|company|university|active|pending|
                           latest|version
               props: label, size, dot, icon, onRemove

Card.jsx      → variants: default|interactive|flat|outlined
               sub: Card.Header, Card.Title, Card.Subtitle,
                    Card.Body, Card.Footer, Card.Badge

Modal.jsx     → sizes: sm|md|lg|xl|full
               sub: Modal.Header, Modal.Body, Modal.Footer
               features: portal, focus trap, scroll lock, ESC key

Input.jsx     → exports: Input, Textarea, Select, DateInput,
                          FormRow, FieldWrapper
               all support: label, hint, error, required, disabled
```

---

## Code Rules — ALWAYS follow
```
1. JSX only — never .tsx, never TypeScript syntax
2. API calls only in src/api/ — never inline in components
3. Business logic only in hooks/ — keep JSX clean
4. Role checks via useRole() hook — never user.role === '...' in JSX
5. Status mapping via getStatusVariant() from src/lib/utils.js
6. Tailwind classes only — no inline styles for colors
7. All imports use @/ alias: import X from '@/components/shared/Button'
8. Never use fetch() — always use Axios client from src/api/client.js
9. Never hardcode hex colors — use Tailwind classes
10. Pages only assemble components — no logic in page files
```

---


## Important Business Rules
```
1. Student can only have ONE project (backend throws ConflictError)
2. Task validation only works when task.status === 'DONE'
3. When task is invalidated → status auto-resets to 'IN_PROGRESS'
4. Meeting date cannot be in the past
5. Task dates must be within parent UserStory dates
6. UserStory dates must be within parent Sprint dates
7. Task title must be unique within its UserStory
8. Meeting can reference: Task OR UserStory OR ReportVersion (optional)
9. Validation can reference a Meeting OR be "hors réunion" (no meetingId)
10. ReportVersion number is auto-incremented per project (no manual input)
11. Only academic_supervisor can validate meeting content
12. Both academic_supervisor and company_supervisor can validate tasks
```