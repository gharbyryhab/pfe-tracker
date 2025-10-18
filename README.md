# PFE Tracker API

## Project Description

**PFE Tracker API** is a backend application for tracking final-year projects (PFE) in a workflow similar to Jira. It allows students and supervisors to manage projects, sprints, user stories, tasks, meetings, and report versions. The system supports three roles: **Student**, **Company Supervisor**, and **University Supervisor**.

The API covers:

- **Project Management:** Create projects, sprints, user stories, and tasks.
- **Task Workflow:** Track task status (ToDo, InProgress, Standby, Done), maintain history, and generate HTML reports per sprint and project.
- **Validations:** Supervisors can validate/invalidate tasks, with timestamps and optional meeting references.
- **Meetings:** Schedule and complete meetings, link them to tasks, user stories, or report versions, validated by the university supervisor.
- **Reports:** Upload multiple versions of project reports; track history and link to meetings.
- **Dashboard:** Chronological journal of events, overall progress per project/sprint/user story, pending validations, latest meetings, and report uploads.

---

## Project Scope (Semester 2025-2026)

- **Backend only:** No front-end this semester.
- **Testing:** Use Postman collections to test endpoints.
- **Authentication & Roles:** Built-in support for Students, Company Supervisors, and University Supervisors.

---

## Tech Stack

- **Node.js**
- **Express.js**
- **MongoDB / PostgreSQL** (depending on implementation)
- **Postman** for API testing

---

## Team Structure

| Team   | Responsibilities                                                       |
| ------ | ---------------------------------------------------------------------- |
| Team A | Projects & Sprints, Dashboard aggregations                             |
| Team B | User Stories & Reports (versions)                                      |
| Team C | Tasks & Workflow (status history)                                      |
| Team D | Validations & Meetings (links to US/Tasks/Reports, meeting validation) |

---

## API Features

### 1. Projects

- Create projects (Students only)
- List projects, sprints, user stories, and tasks

### 2. Sprints

- Create sprints under a project
- Track progress and generate sprint reports

### 3. User Stories & Tasks

- Create user stories and tasks
- Update task status: `ToDo`, `InProgress`, `Standby`, `Done`
- View task history
- Link tasks to meetings and reports

### 4. Meetings

- Schedule meetings with agenda
- Complete meeting notes after the meeting
- Validate meeting content (University Supervisor)

### 5. Reports

- Upload multiple versions of reports
- Track version history and link to meetings
- Generate HTML reports per sprint and for the whole project

### 6. Validations

- Supervisors validate or invalidate tasks
- Each validation contains status, author, timestamp, and meeting reference

### 7. Dashboard

- Chronological journal of events (meetings, validations, task status changes, report uploads)
- Overall progress summary per project, sprint, and user story

---

## Installation

```bash
# Clone the repository
git clone https://github.com/<username>/pfe-tracker-api.git
cd pfe-tracker-api

# Install dependencies
npm install

# Start the server
npm run dev
```
