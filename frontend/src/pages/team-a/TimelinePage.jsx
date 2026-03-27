import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ScrollText } from "lucide-react";
import AppLayout from "../../components/shared/AppLayout";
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

  return (
    <AppLayout title="Timeline">
      <div className={`${MAIN_BLEED} min-h-screen bg-gray-50`}>
        <div className="relative overflow-hidden border-b border-gray-100 bg-white px-8 py-8">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-primary-50 opacity-60"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-32 top-6 h-24 w-24 rounded-full bg-primary-100 opacity-40"
            aria-hidden
          />
          <div className="relative z-10 mx-auto max-w-4xl">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-2 text-xs font-medium text-gray-400">
                  <Link
                    to="/dashboard"
                    className="transition hover:text-primary-500 focus:outline-none focus-visible:underline"
                  >
                    Dashboard
                  </Link>
                  <span className="text-gray-300"> / Timeline</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 shadow-sm">
                    <ScrollText
                      className="h-5 w-5 text-white"
                      aria-hidden
                    />
                  </div>
                  <h1 className="min-w-0 text-3xl font-bold text-gray-900">
                    Project Chronicle
                  </h1>
                </div>
                <p className="mt-1 text-sm text-gray-400 ml-[3.25rem]">
                  {projectTitle}
                </p>
              </div>
              <div className="shrink-0 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white shadow-sm">
                ({journal.length} event{journal.length === 1 ? "" : "s"})
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-6 py-8 sm:px-7">
          <TimelineFilters
            filters={journalFilters}
            onFilterChange={setJournalFilters}
            month={journalMonth}
            year={journalYear}
            onPeriodChange={(month, year) => setJournalPeriod(month, year)}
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
