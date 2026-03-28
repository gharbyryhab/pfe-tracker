import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../../components/shared/AppLayout";
import { useAuthStore } from "../../store/authStore";
import { useDashboardStore } from "../../store/dashboardStore";
import ProjectList from "../../components/team-a/dashboard/ProjectList";
import HeroProgressCard from "../../components/team-a/dashboard/HeroProgressCard";
import SprintProgressCard from "../../components/team-a/dashboard/SprintProgressCard";
import StatCards from "../../components/team-a/dashboard/StatCards";
import RecentActivity from "../../components/team-a/dashboard/RecentActivity";
import UpcomingMeetings from "../../components/team-a/dashboard/UpcomingMeetings";
import ReportStatus from "../../components/team-a/dashboard/ReportStatus";
import BlockedTasks from "../../components/team-a/dashboard/BlockedTasks";
import PendingValidations from "../../components/team-a/dashboard/PendingValidations";

function DashboardView({ selectedProject, overview, journal }) {
  const o = overview ?? {};
  const projectTitle =
    selectedProject?.title ?? o?.project?.title ?? "—";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500">{projectTitle}</p>
          </div>
          <Link
            to="/timeline"
            className="mt-2 text-sm font-medium text-primary-600 hover:text-primary-700 sm:mt-0"
          >
            View Timeline →
          </Link>
        </header>

        <div className="mb-5 grid grid-cols-4 gap-5 items-stretch">
          <div className="col-span-1 h-full min-h-0">
            <HeroProgressCard projectProgress={o.projectProgress ?? 0} />
          </div>
          <div className="col-span-2 h-full min-h-0">
            <SprintProgressCard hierarchy={o.hierarchy} />
          </div>
          <div className="col-span-1 h-full min-h-0">
            <UpcomingMeetings lastMeetings={o.lastMeetings} />
          </div>
        </div>

        <div className="mb-5 grid grid-cols-3 gap-5 items-stretch">
          <StatCards overview={o} />
        </div>

        <div className="mb-5 grid grid-cols-4 gap-5 items-stretch">
          <div className="col-span-3 h-full min-h-0">
            <RecentActivity journal={journal} />
          </div>
          <div className="col-span-1 h-full min-h-0">
            <ReportStatus latestReports={o.latestReports ?? []} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5 items-stretch">
          <div className="h-full min-h-0">
            <BlockedTasks blockedTasks={o.blockedTasks} />
          </div>
          <div className="h-full min-h-0">
            <PendingValidations pendingValidations={o.pendingValidations} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  const projects = useDashboardStore((s) => s.projects);
  const selectedProject = useDashboardStore((s) => s.selectedProject);
  const overview = useDashboardStore((s) => s.overview);
  const journal = useDashboardStore((s) => s.journal);
  const loading = useDashboardStore((s) => s.loading);
  const error = useDashboardStore((s) => s.error);
  const loadDashboard = useDashboardStore((s) => s.loadDashboard);
  const selectProject = useDashboardStore((s) => s.selectProject);

  const isStudent = role === "student";
  const isSupervisor =
    role === "academic_supervisor" || role === "company_supervisor";

  // Récupérer l'ID du projet étudiant pour la redirection Reports
  const projectId = selectedProject?._id;

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Redirection vers Reports (si nécessaire via un bouton)
  // Note: Si vous avez un bouton Reports dans le dashboard, vous devrez l'ajouter
  const handleReportsClick = () => {
    if (isStudent && projectId) {
      navigate(`/projects/${projectId}/reports`);
    } else if (isSupervisor) {
      navigate(`/supervisor/projects`);
    } else {
      alert("Access denied. You don't have permission to view reports.");
    }
  };

  return (
    <AppLayout title="Dashboard">
      {loading ? (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 px-6 py-16">
          <div
            className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-primary-600"
            aria-hidden
          />
          <p className="text-sm text-gray-600">Loading dashboard…</p>
        </div>
      ) : error ? (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 py-16">
          <p className="max-w-md text-center text-sm text-red-600">{error}</p>
        </div>
      ) : isStudent ? (
        <DashboardView
          selectedProject={selectedProject}
          overview={overview}
          journal={journal}
        />
      ) : isSupervisor ? (
        !selectedProject ? (
          <div className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-6 py-8">
              <ProjectList projects={projects} onSelect={selectProject} />
            </div>
          </div>
        ) : (
          <div className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-6 pt-8">
              <button
                type="button"
                onClick={() => selectProject(null)}
                className="text-sm font-medium text-primary-600 transition-colors hover:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                ← All projects
              </button>
            </div>
            <DashboardView
              selectedProject={selectedProject}
              overview={overview}
              journal={journal}
            />
          </div>
        )
      ) : (
        <DashboardView
          selectedProject={selectedProject}
          overview={overview}
          journal={journal}
        />
      )}
    </AppLayout>
  );
}