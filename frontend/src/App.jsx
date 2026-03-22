import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage"; // ← ajouter
import DashboardPage from "./pages/team-a/DashboardPage";
import ProjectsPage from "./pages/team-a/ProjectsPage";
import SprintsPage from "./pages/team-a/SprintsPage";

// Route protégée — redirige vers /login si pas connecté
const PrivateRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  return token ? children : <Navigate to="/login" />;
};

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
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />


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
        // Ajouter cette route
        <Route
          path="/sprints"
          element={<PrivateRoute><SprintsPage /></PrivateRoute>}
        />

        {/* Redirect par défaut */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}