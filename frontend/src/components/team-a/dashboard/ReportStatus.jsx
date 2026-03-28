const getBadge = (report) => {
  if (report.validationStatus === "validated") {
    return (
      <span className="bg-green-100 text-green-700 text-xs font-semibold 
        px-2.5 py-1 rounded-full">
        Validated
      </span>
    );
  }
  if (report.validationStatus === "rejected") {
    return (
      <span className="bg-red-100 text-red-600 text-xs font-semibold 
        px-2.5 py-1 rounded-full">
        Rejected
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs text-gray-400">
      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse 
        inline-block" />
      Pending
    </span>
  );
};

export default function ReportStatus({ latestReports }) {
  const raw = Array.isArray(latestReports) ? latestReports : [];
  const list = raw.slice(0, 4);

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-400">
        Report Submission Status
      </h2>
      {list.length === 0 ? (
        <p className="flex-1 text-sm text-gray-400">No reports submitted yet</p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {list.map((r, idx) => (
            <li
              key={String(r._id ?? idx)}
              className="flex items-center justify-between gap-3 border-b border-gray-50 py-2.5 last:border-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-700">
                  Report Version {r.versionNumber ?? "—"}
                </p>
                {r.fileName ? (
                  <p className="text-xs text-gray-400">{r.fileName}</p>
                ) : null}
              </div>
              <div className="shrink-0">{getBadge(r)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
