// App.jsx
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import UnauthorizedPage from "./pages/auth/UnauthorizedPage";
import NotFoundPage from "./pages/auth/NotFoundPage";
import SettingsPage from "./pages/auth/SettingsPage";
import DashboardPage from "./pages/team-a/DashboardPage";
import TimelinePage from "./pages/team-a/TimelinePage";
import ProjectsPage from "./pages/team-a/ProjectsPage";
import SprintsPage from "./pages/team-a/SprintsPage";
import StudentsProjectsListPage from "./pages/team-d/StudentsProjectsListPage";
import StudentTrackingPage from "./pages/team-d/StudentTrackingPage";
import StudentValidationsPage from "./pages/team-d/StudentValidationsPage";
import UserStoriesPage from "./pages/team-b/UserStoriesPage";
import TasksPage from "./pages/team-c/TasksPage";
import MeetingsPage from "./pages/team-d/MeetingsPage";
import ReportVersionPage from "./pages/team-b/ReportVersionPage";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import SupervisorReportsPage from "./pages/team-b/SupervisorReportsPage";
import SupervisorReportHistoryPage from "./pages/team-b/SupervisorReportHistoryPage";

function RootRedirect() {
  const token = useAuthStore((s) => s.token);
  const authReady = useAuthStore((s) => s.authReady);
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }
  return <Navigate to={token ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  useEffect(() => {
    useAuthStore.getState().bootstrap();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />


  {/* Route pour la liste globale des étudiants */}
       <Route path="/supervisor/projects" element={<StudentsProjectsListPage />}/>
        
        {/* Route dynamique pour le suivi d'un étudiant spécifique */}
          <Route
            path="/track-student-project/:studentId/:projectId"
            element={<StudentTrackingPage />}
          />

          <Route
            path="/student-validations/:studentId"
            element={<StudentValidationsPage />}
          />
          
        {/* Protégées */}
        {/* Authenticated — all logged-in roles */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/timeline"
          element={
            <ProtectedRoute>
              <TimelinePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Projects & sprints — all authenticated roles */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <ProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:projectId/sprints"
          element={
            <ProtectedRoute>
              <SprintsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sprints"
          element={
            <ProtectedRoute>
              <SprintsPage />
            </ProtectedRoute>
          }
        />

        {/* team-b, team-c */}
        <Route
          path="/projects/:projectId/sprints/:sprintId/userstories"
          element={
            <ProtectedRoute>
              <UserStoriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:projectId/sprints/:sprintId/userstories/:userStoryId/tasks"
          element={
            <ProtectedRoute>
              <TasksPage />
            </ProtectedRoute>
          }
        />

        {/* Student Reports - URL sémantique */}
        <Route
          path="/projects/:projectId/reports"
          element={
            <ProtectedRoute>
              <ReportVersionPage />
            </ProtectedRoute>
          }
        />

        <Route
        path="/supervised-projects"
        element={
          <ProtectedRoute>
            <SupervisorReportsPage />
          </ProtectedRoute>
        }
      />

       <Route
          path="/supervised-projects/:projectId/report-versions"
          element={
            <ProtectedRoute>
              <SupervisorReportHistoryPage />
            </ProtectedRoute>
          }
        />

        {/* team-d */}
        <Route
          path="/meetings"
          element={
            <ProtectedRoute
              allowedRoles={["student", "academic_supervisor"]}
            >
              <MeetingsPage />
            </ProtectedRoute>
          }
        />


        <Route
          path="/supervisor/projects/:projectId/reports"
          element={
            <ProtectedRoute>
              <SupervisorReportsPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}