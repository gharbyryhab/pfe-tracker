import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useSidebarStore } from "../../store/sidebarStore";
import { BASE_SERVER_URL } from "../../constants";
import {
  LayoutDashboard,
  FolderOpen,
  Zap,
  ClipboardList,
  Calendar,
  BarChart2,
  CheckCircle,
  Settings,
  LogOut,
} from "lucide-react";

const navLinks = [
  { label: "Dashboard",   path: "/dashboard",   icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: "Projects",    path: "/projects",     icon: <FolderOpen      className="h-5 w-5" /> },
  { label: "Sprints",     path: "/sprints",      icon: <Zap             className="h-5 w-5" /> },
  { label: "Tasks",       path: "/tasks",        icon: <ClipboardList   className="h-5 w-5" /> },
  { label: "Meetings",    path: "/meetings",     icon: <Calendar        className="h-5 w-5" /> },
  { label: "Reports",     path: "/reports",      icon: <BarChart2       className="h-5 w-5" /> },
  { label: "Validations", path: "/validations",  icon: <CheckCircle     className="h-5 w-5" /> },
];

export default function Sidebar() {
  const { isOpen } = useSidebarStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const photoUrl = user?.profilePhoto ? `${BASE_SERVER_URL}/${user.profilePhoto}` : null;
  const initial  = user?.name?.[0]?.toUpperCase() || "?";
  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <aside
      className={`h-screen fixed left-0 top-0 flex flex-col transition-all duration-300 z-20
        ${isOpen ? "w-56" : "w-16"}`}
      style={{ backgroundColor: "#3730A3" }}
    >
      {/* ── Logo ─────────────────────────────────────────────────────── */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-primary-700
        ${!isOpen && "justify-center"}`}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "#4F46E5" }}>
          <ClipboardList className="h-5 w-5 text-white" />
        </div>
        {isOpen && (
          <span className="text-white font-bold text-base whitespace-nowrap tracking-wide">
            PFE Tracker
          </span>
        )}
      </div>

      {/* ── Nav ──────────────────────────────────────────────────────── */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navLinks.map((link) => {
          const active = isActive(link.path);
          return (
            <div key={link.path} className="relative group">
              <button
                onClick={() => navigate(link.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                  transition-all duration-150 text-sm font-medium
                  ${!isOpen && "justify-center"}
                  ${active
                    ? "text-white"
                    : "text-primary-200 hover:text-white"}`}
                style={active
                  ? { backgroundColor: "#4F46E5" }
                  : undefined}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = "#4338CA"; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
              >
                <span className="flex-shrink-0">{link.icon}</span>
                {isOpen && <span className="whitespace-nowrap">{link.label}</span>}
              </button>

              {/* Tooltip when collapsed */}
              {!isOpen && (
                <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2
                  text-white text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap
                  opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50
                  shadow-lg"
                  style={{ backgroundColor: "#1F2937" }}>
                  {link.label}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* ── Bottom ───────────────────────────────────────────────────── */}
      <div className="px-2 py-3 space-y-0.5"
        style={{ borderTop: "1px solid #4338CA" }}>

        {/* Settings */}
        <div className="relative group">
          <button
            onClick={() => navigate("/settings")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
              transition-all duration-150 text-sm font-medium
              ${!isOpen && "justify-center"}
              ${isActive("/settings") ? "text-white" : "text-primary-200 hover:text-white"}`}
            style={isActive("/settings")
              ? { backgroundColor: "#4F46E5" }
              : undefined}
            onMouseEnter={(e) => { if (!isActive("/settings")) e.currentTarget.style.backgroundColor = "#4338CA"; }}
            onMouseLeave={(e) => { if (!isActive("/settings")) e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            <Settings className="h-5 w-5 flex-shrink-0" />
            {isOpen && <span>Settings</span>}
          </button>
          {!isOpen && (
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2
              text-white text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap
              opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg"
              style={{ backgroundColor: "#1F2937" }}>
              Settings
            </div>
          )}
        </div>

        {/* User / Logout */}
        <div className="relative group">
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
              transition-all duration-150 text-primary-200
              hover:text-red-300
              ${!isOpen && "justify-center"}`}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(239,68,68,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            {/* Avatar */}
            <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center
              flex-shrink-0 border-2"
              style={{ borderColor: "#4338CA", backgroundColor: "#4F46E5" }}>
              {photoUrl
                ? <img src={photoUrl} alt="avatar" className="w-full h-full object-cover" />
                : <span className="text-white font-bold text-xs">{initial}</span>}
            </div>

            {isOpen && (
              <div className="flex items-center justify-between flex-1 overflow-hidden">
                <div className="overflow-hidden">
                  <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                  <p className="text-xs truncate" style={{ color: "#A5B4FC" }}>{user?.email}</p>
                </div>
                <LogOut className="h-4 w-4 flex-shrink-0" style={{ color: "#A5B4FC" }} />
              </div>
            )}
          </button>

          {!isOpen && (
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2
              text-white text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap
              opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg"
              style={{ backgroundColor: "#1F2937" }}>
              Sign out
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}