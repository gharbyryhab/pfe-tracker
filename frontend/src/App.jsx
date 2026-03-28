// App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import DashboardPage from "./pages/team-a/DashboardPage";
import ProjectsPage from "./pages/team-a/ProjectsPage";
import SprintsPage from "./pages/team-a/SprintsPage";
import UserStoriesPage from "./pages/team-b/UserStoriesPage";
import TasksPage from "./pages/team-c/TasksPage";
import MeetingsPage from "./pages/team-d/MeetingsPage";
import ReportVersionPage from "./pages/team-b/ReportVersionPage";
import SupervisorReportsPage from "./pages/team-b/SupervisorReportsPage";
import SupervisorReportHistoryPage from "./pages/team-b/SupervisorReportHistoryPage";

const PrivateRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  return token ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <PrivateRoute>
              <ProjectsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/projects/:projectId/sprints"
          element={
            <PrivateRoute>
              <SprintsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/projects/:projectId/sprints/:sprintId/userstories"
          element={
            <PrivateRoute>
              <UserStoriesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/projects/:projectId/sprints/:sprintId/userstories/:userStoryId/tasks"
          element={
            <PrivateRoute>
              <TasksPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/sprints"
          element={
            <PrivateRoute>
              <SprintsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/meetings"
          element={
            <PrivateRoute>
              <MeetingsPage />
            </PrivateRoute>
          }
        />

        {/* Student Reports */}
        <Route
          path="/projects/:projectId/report-versions"
          element={
            <PrivateRoute>
              <ReportVersionPage />
            </PrivateRoute>
          }
        />

        {/* Supervisor Reports */}
        <Route
          path="/supervised-projects"
          element={
            <PrivateRoute>
              <SupervisorReportsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/supervised-projects/:projectId/report-versions"
          element={
            <PrivateRoute>
              <SupervisorReportHistoryPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}
