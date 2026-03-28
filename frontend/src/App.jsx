import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import DashboardPage from "./pages/team-a/DashboardPage";
import ProjectsPage from "./pages/team-a/ProjectsPage";
import SprintsPage from "./pages/team-a/SprintsPage";
import StudentsProjectsListPage from "./pages/team-d/StudentsProjectsListPage";
import StudentTrackingPage from "./pages/team-d/StudentTrackingPage";
import StudentValidationsPage from "./pages/team-d/StudentValidationsPage";

// Route protégée — redirige vers /login si pas connecté
const PrivateRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  return token ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />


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
        <Route
          path="/dashboard"
          element={<PrivateRoute><DashboardPage /></PrivateRoute>}
        />
        <Route
          path="/projects"
          element={<PrivateRoute><ProjectsPage /></PrivateRoute>}
        />
        <Route
          path="/projects/:projectId/sprints"
          element={<PrivateRoute><SprintsPage /></PrivateRoute>}
        />
        <Route path="/sprints" element={<PrivateRoute><SprintsPage /></PrivateRoute>} />

        {/* Redirect par défaut */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}
