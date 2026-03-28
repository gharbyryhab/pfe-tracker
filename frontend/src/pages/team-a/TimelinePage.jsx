import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ScrollText } from "lucide-react";
import AppLayout from "../../components/shared/AppLayout";
import PageHeroHeader from "../../components/team-a/dashboard/PageHeroHeader";
import { useAuthStore } from "../../store/authStore";
import { useDashboardStore } from "../../store/dashboardStore";
import TimelineFilters from "../../components/team-a/dashboard/timeline/TimelineFilters";
import TimelineView from "../../components/team-a/dashboard/timeline/TimelineView";

const MAIN_BLEED = "-mx-6 -mt-6";

export default function TimelinePage() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;

  const selectedProject = useDashboardStore((s) => s.selectedProject);
  const journal = useDashboardStore((s) => s.journal);
  const journalLoading = useDashboardStore((s) => s.journalLoading);
  const journalError = useDashboardStore((s) => s.journalError);
  const journalFilters = useDashboardStore((s) => s.journalFilters);
  const journalMonth = useDashboardStore((s) => s.journalMonth);
  const journalYear = useDashboardStore((s) => s.journalYear);
  const loadJournal = useDashboardStore((s) => s.loadJournal);
  const setJournalFilters = useDashboardStore((s) => s.setJournalFilters);
  const setJournalPeriod = useDashboardStore((s) => s.setJournalPeriod);

  const isSupervisor =
    role === "academic_supervisor" || role === "company_supervisor";

  const timelineExcludeTypes =
    role === "company_supervisor" ? ["meeting"] : [];

  useEffect(() => {
    if (role !== "company_supervisor") return;
    const jf = useDashboardStore.getState().journalFilters;
    const f = jf.filter((t) => t !== "meeting");
    if (f.length === jf.length) return;
    setJournalFilters(
      f.length ? f : ["status_change", "validation", "report"]
    );
  }, [role, setJournalFilters]);

  useEffect(() => {
    if (!selectedProject?._id) return;
    const { journalMonth: m, journalYear: y } =
      useDashboardStore.getState();
    loadJournal(selectedProject._id, {
      month: m ?? undefined,
      year: y ?? undefined,
    });
  }, [selectedProject?._id, loadJournal]);

  const filteredEvents = useMemo(
    () =>
      (Array.isArray(journal) ? journal : []).filter((e) =>
        journalFilters.includes(e.type)
      ),
    [journal, journalFilters]
  );

  if (!selectedProject) {
    return (
      <AppLayout title="Timeline">
        <div
          className={`${MAIN_BLEED} flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 px-6 py-16`}
        >
          <p className="max-w-md text-center text-sm text-gray-600">
            {isSupervisor
              ? "Please select a project from the Dashboard first"
              : "Open the Dashboard to load your project."}
          </p>
          <Link
            to="/dashboard"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            Go to Dashboard
          </Link>
        </div>
      </AppLayout>
    );
  }

  const projectTitle = selectedProject.title ?? "—";

  const eventCount = filteredEvents.length;

  return (
    <AppLayout title="Timeline">
      <div className={`${MAIN_BLEED} min-h-screen bg-gray-50`}>
        <PageHeroHeader
          maxWidthClass="max-w-4xl"
          icon={ScrollText}
          title="Project Chronicle"
          subtitle={projectTitle}
          breadcrumb={
            <>
              <Link
                to="/dashboard"
                className="font-medium text-gray-600 transition hover:text-primary-600 focus:outline-none focus-visible:underline"
              >
                Dashboard
              </Link>
              <span className="text-gray-300"> / </span>
              <span className="text-gray-400">Timeline</span>
            </>
          }
          rightSlot={
            <div className="rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25">
              ({eventCount} event{eventCount === 1 ? "" : "s"})
            </div>
          }
        />

        <div className="mx-auto max-w-4xl px-6 py-8 sm:px-7">
          <TimelineFilters
            filters={journalFilters}
            onFilterChange={setJournalFilters}
            month={journalMonth}
            year={journalYear}
            onPeriodChange={(month, year) => setJournalPeriod(month, year)}
            excludeTypes={timelineExcludeTypes}
          />

          {journalError ? (
            <p className="mb-4 text-center text-sm text-red-600">
              {journalError}
            </p>
          ) : null}

          {journalLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div
                className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-primary-500"
                aria-hidden
              />
              <p className="text-sm text-gray-500">Loading events...</p>
            </div>
          ) : (
            <TimelineView events={filteredEvents} />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
