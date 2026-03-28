// components/shared/Sidebar.jsx
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useSidebarStore } from "../../store/sidebarStore";
import { BASE_SERVER_URL } from "../../constants";
import { useState, useEffect } from "react";
import { projectApi } from "../../api/projects";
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

export default function Sidebar() {
  const { isOpen } = useSidebarStore();
  const { user, logout, token } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [projectId, setProjectId] = useState(null);
  const [loadingProject, setLoadingProject] = useState(true);

  console.log('Sidebar - User role:', user?.role);
  console.log('Sidebar - User ID:', (user?._id || user?.id));

  const isStudent = user?.role === 'student';
  const isAcademicSupervisor = user?.role === 'academic_supervisor';
  const isCompanySupervisor = user?.role === 'company_supervisor';
  const isSupervisor = isAcademicSupervisor || isCompanySupervisor;

  console.log('Sidebar - isStudent:', isStudent);
  console.log('Sidebar - isSupervisor:', isSupervisor);
  console.log('Sidebar - isAcademicSupervisor:', isAcademicSupervisor);
  console.log('Sidebar - isCompanySupervisor:', isCompanySupervisor);

  useEffect(() => {
  const fetchProject = async () => {
    if (!token || !isStudent) {
      setLoadingProject(false);
      return;
    }
    try {
      const projects = await projectApi.getAll(token);
      const studentId = user?._id || user?.id;
      const studentProject = projects.find(p => 
        p.studentId === studentId ||
        p.studentId?._id === studentId ||
        String(p.studentId) === String(studentId)
      );
      if (studentProject) {
        setProjectId(studentProject._id);
      }
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setLoadingProject(false);
    }
  };
  fetchProject();
}, [token, isStudent, user]); 

  const photoUrl = user?.profilePhoto ? `${BASE_SERVER_URL}/${user.profilePhoto}` : null;
  const initial = user?.name?.[0]?.toUpperCase() || "?";
  const isActive = (href) => {
    const path = location.pathname;
    if (href === "/projects") {
      return path === "/projects";
    }
    if (href === "/supervisor/projects") {
      return (
        path === "/supervisor/projects" ||
        path.startsWith("/supervisor/projects/")
      );
    }
    if (href === "/sprints") {
      return path === "/sprints" || path.includes("/sprints");
    }
    return path === href || path.startsWith(`${href}/`);
  };

  const getNavLinks = () => {
    const links = [
      { label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
      {label: "Projects", path: "/projects" , icon: <FolderOpen className="h-5 w-5" />},      { label: "Sprints", path: "/sprints", icon: <Zap className="h-5 w-5" /> },
    
      ...(!isCompanySupervisor ? [{ label: "Meetings", path: "/meetings", icon: <Calendar className="h-5 w-5" /> }] : []),

      
    ];

    // Reports link based on role
    if (isStudent && projectId) {
      const reportPath = `/projects/${projectId}/reports`;
      console.log('Sidebar - Adding student reports link:', reportPath);
      links.push({
        label: "Reports",
        path: reportPath,
        icon: <BarChart2 className="h-5 w-5" />
      });
    } else if (isSupervisor) {
      const reportPath = `/supervised-projects`;
      console.log('Sidebar - Adding supervisor reports link:', reportPath);
      links.push({
        label: "Reports",
        path: reportPath,
        icon: <BarChart2 className="h-5 w-5" />
      });
    } else if (!loadingProject) {
      console.log('Sidebar - Reports link disabled');
      links.push({
        label: "Reports",
        path: null,
        icon: <BarChart2 className="h-5 w-5" />,
        disabled: true,
        tooltip: isStudent ? "Create a project first" : "Access denied"
      });
    }

      if (isStudent) {
        links.push({
          label: "Validations",
          path: `/student-validations/${user?._id || user?.id}`,
          icon: <CheckCircle className="h-5 w-5" />
        });
      }
      else {
        links.push({
          label: "Validations",
          path: "/supervisor/projects",
                icon: <CheckCircle className="h-5 w-5" />
        });
      }
    return links;
  };

  const navLinks = getNavLinks();
  console.log('Sidebar - Final navLinks:', navLinks.map(l => ({ label: l.label, path: l.path, disabled: l.disabled })));

  const handleNavigation = (path) => {
    if (path) {
      console.log('Sidebar - Navigating to:', path);
      navigate(path);
    }
  };

  return (
    <aside
      className={`h-screen fixed left-0 top-0 flex flex-col transition-all duration-300 z-20
        ${isOpen ? "w-56" : "w-16"}`}
      style={{ backgroundColor: "#3730A3" }}
    >
      {/* Logo — links to dashboard */}
      <Link
        to="/dashboard"
        className={`flex items-center gap-3 px-4 py-5 border-b border-primary-700 no-underline
          hover:bg-white/5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40
          ${!isOpen && "justify-center"}`}
        aria-label="PFE Tracker — Dashboard"
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "#4F46E5" }}
        >
          <ClipboardList className="h-5 w-5 text-white" />
        </div>
        {isOpen && (
          <span className="text-white font-bold text-base whitespace-nowrap tracking-wide">
            PFE Tracker
          </span>
        )}
      </Link>

      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navLinks.map((link) => {
          const active = link.path ? isActive(link.path) : false;
          const isDisabled = link.disabled;

          return (
            <div key={link.label} className="relative group">
              <button
                onClick={() => !isDisabled && handleNavigation(link.path)}
                disabled={isDisabled}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                  transition-all duration-150 text-sm font-medium
                  ${!isOpen && "justify-center"}
                  ${isDisabled && "opacity-50 cursor-not-allowed"}
                  ${active
                    ? "text-white"
                    : "text-primary-200 hover:text-white"}`}
                style={active
                  ? { backgroundColor: "#4F46E5" }
                  : undefined}
                onMouseEnter={(e) => {
                  if (!active && !isDisabled)
                    e.currentTarget.style.backgroundColor = "#4338CA";
                }}
                onMouseLeave={(e) => {
                  if (!active && !isDisabled)
                    e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <span className="flex-shrink-0">{link.icon}</span>
                {isOpen && <span className="whitespace-nowrap">{link.label}</span>}
              </button>

              {!isOpen && (
                <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2
                  text-white text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap
                  opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50
                  shadow-lg"
                  style={{ backgroundColor: "#1F2937" }}>
                  {link.tooltip || link.label}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="px-2 py-3 space-y-0.5"
        style={{ borderTop: "1px solid #4338CA" }}>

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